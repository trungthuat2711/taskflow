import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { createHash } from 'crypto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { RbacService } from '../rbac/rbac.service';
import { TokenBlacklistService } from '../token-blacklist/token-blacklist.service';
import { SYSTEM_ROLES } from '../rbac/rbac.constants';
import { hasImageSignature } from 'src/common/utils/image-signature.util';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly rbacService: RbacService,
    private readonly tokenBlacklistService: TokenBlacklistService,
  ) {}

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOneBy({ email: this.normalizeEmail(email) });
  }

  findById(id: number): Promise<User | null> {
    return this.userRepository.findOneBy({ id });
  }

  findByGoogleId(googleId: string): Promise<User | null> {
    return this.userRepository.findOneBy({ googleId });
  }

  async linkGoogleAccount(
    userId: number,
    googleId: string,
    googleName: string,
    resetCredentials: boolean,
  ): Promise<User> {
    await this.userRepository.update(userId, {
      googleId,
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
      ...(resetCredentials
        ? { password: null, currentHashedRefreshToken: null, name: googleName }
        : {}),
    });

    if (resetCredentials) {
      await this.tokenBlacklistService.revokeAllForUser(userId);
    }
    return this.getByIdOrFail(userId);
  }

  async getByIdOrFail(id: number): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`Không tìm thấy user id = ${id}`);
    }
    return user;
  }

  async markEmailAsVerified(userId: number): Promise<void> {
    await this.userRepository.update(userId, {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
      emailVerificationAttempts: 0,
    });
  }

  async reserveVerificationAttempt(
    userId: number,
    max: number,
  ): Promise<boolean> {
    const result = await this.userRepository
      .createQueryBuilder()
      .update(User)
      .set({
        emailVerificationAttempts: () => '"emailVerificationAttempts" + 1',
      })
      .where('"id" = :id AND "emailVerificationAttempts" < :max', {
        id: userId,
        max,
      })
      .execute();
    return (result.affected ?? 0) > 0;
  }

  async setEmailVerificationToken(
    userId: number,
    hashedOtp: string,
    expires: Date,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      emailVerificationToken: hashedOtp,
      emailVerificationExpires: expires,
      emailVerificationAttempts: 0,
    });
  }

  async setPasswordResetToken(id: number, token: string, expires: Date) {
    return await this.userRepository.update(id, {
      passwordResetToken: token,
      passwordResetExpires: expires,
    });
  }

  async resetPassword(
    userId: number,
    hashedNewPassword: string,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      password: hashedNewPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
      currentHashedRefreshToken: null,
    });
  }

  async overwriteUnverifiedUser(userId: number, data: Partial<User>) {
    await this.userRepository.update(userId, data);
  }

  create(data: Partial<User>): Promise<User> {
    const user = this.userRepository.create({
      ...data,
      ...(data.email ? { email: this.normalizeEmail(data.email) } : {}),
    });
    return this.userRepository.save(user);
  }

  async updateRefreshToken(
    userId: number,
    refreshToken: string | null,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      currentHashedRefreshToken: refreshToken
        ? this.hashToken(refreshToken)
        : null,
      previousRefreshTokenHash: null,
      previousRefreshRotatedAt: null,
    });
  }

  async revokeRefreshTokens(userId: number): Promise<void> {
    await this.updateRefreshToken(userId, null);
  }

  async rotateRefreshToken(
    userId: number,
    expectedHash: string,
    newHash: string,
  ): Promise<boolean> {
    const result = await this.userRepository.update(
      { id: userId, currentHashedRefreshToken: expectedHash },
      {
        currentHashedRefreshToken: newHash,
        previousRefreshTokenHash: expectedHash,
        previousRefreshRotatedAt: new Date(),
      },
    );
    return (result.affected ?? 0) > 0;
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async updateAvatar(id: number, file: Express.Multer.File): Promise<User> {
    if (!hasImageSignature(file.buffer)) {
      throw new BadRequestException(
        'Tệp không phải ảnh JPG, PNG hoặc WEBP hợp lệ',
      );
    }

    const user = await this.getByIdOrFail(id);

    const uploaded = await this.cloudinaryService.uploadImage(file, 'users');

    const oldPublicId = user.avatarPublicId;
    user.avatarUrl = uploaded.secure_url;
    user.avatarPublicId = uploaded.public_id;

    let saved: User;
    try {
      saved = await this.userRepository.save(user);
    } catch (error) {
      await this.cloudinaryService.deleteImage(uploaded.public_id);
      throw error;
    }

    if (oldPublicId) {
      await this.cloudinaryService.deleteImage(oldPublicId);
    }

    return saved;
  }

  async deleteAvatar(id: number): Promise<User> {
    const user = await this.getByIdOrFail(id);

    if (!user.avatarUrl && !user.avatarPublicId) {
      throw new BadRequestException('Người dùng này chưa có ảnh');
    }

    const publicId = user.avatarPublicId;
    user.avatarUrl = null;
    user.avatarPublicId = null;
    const saved = await this.userRepository.save(user);

    if (publicId) {
      await this.cloudinaryService.deleteImage(publicId);
    }

    return saved;
  }

  async assignRole(
    targetUserId: number,
    newRoleId: number,
    actor: { userId: number; roleId: number },
  ): Promise<User> {
    if (targetUserId === actor.userId) {
      throw new BadRequestException(
        'Không thể tự thay đổi vai trò của chính mình',
      );
    }

    const user = await this.getByIdOrFail(targetUserId);
    const newRole = await this.rbacService.getRoleOrFail(newRoleId);
    if (user.roleId === newRole.id) {
      return user;
    }

    const newRolePermissions = await this.rbacService.getPermissionsByRoleId(
      newRole.id,
    );
    await this.rbacService.assertCanGrant(actor.roleId, newRolePermissions);

    const adminRole = await this.rbacService.getRoleByNameOrFail(
      SYSTEM_ROLES.ADMIN,
    );
    if (user.roleId === adminRole.id) {
      const adminCount = await this.userRepository.count({
        where: { roleId: adminRole.id },
      });
      if (adminCount <= 1) {
        throw new BadRequestException('Phải còn ít nhất 1 quản trị viên');
      }
    }

    await this.userRepository.update(user.id, { roleId: newRole.id });

    await this.tokenBlacklistService.revokeAllForUser(user.id);

    return this.getByIdOrFail(user.id);
  }
}
