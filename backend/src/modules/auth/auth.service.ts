import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { TokenBlacklistService } from '../token-blacklist/token-blacklist.service';
import { RbacService } from '../rbac/rbac.service';
import { SYSTEM_ROLES } from '../rbac/rbac.constants';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserRegisteredEvent } from './events/user-registered.event';
import { generateOtp, hashToken, safeEqual } from 'src/common/utils/token.util';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { randomBytes } from 'crypto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ACCESS_TOKEN_EXPIRES_IN, MAX_VERIFY_ATTEMPTS, REFRESH_GRACE_MS } from './auth.constants';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { TokenPair } from './interfaces/token-pair.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly tokenBlacklistService: TokenBlacklistService,
    private readonly rbacService: RbacService,
  ) {}

  async register(dto: RegisterDto): Promise<User> {
    const existingUser = await this.userService.findByEmail(dto.email);
    if (existingUser) {
      const isStaleUnverified =
        !existingUser.isEmailVerified &&
        existingUser.emailVerificationExpires &&
        existingUser.emailVerificationExpires < new Date();

      if (!isStaleUnverified) {
        throw new ConflictException('Email đã được sử dụng');
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);
      const otp = generateOtp();
      await this.userService.overwriteUnverifiedUser(existingUser.id, {
        password: hashedPassword,
        name: dto.name,
        emailVerificationToken: hashToken(otp),
        emailVerificationExpires: new Date(Date.now() + 15 * 60 * 1000),
        emailVerificationAttempts: 0,
      });
      this.eventEmitter.emit(
        'user.registered',
        new UserRegisteredEvent(existingUser.id, dto.email, dto.name, otp),
      );
      const refreshed = await this.userService.getByIdOrFail(existingUser.id);
      return refreshed;
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(dto.password, saltRounds);
    const otp = generateOtp();

    const defaultRole = await this.rbacService.getRoleByNameOrFail(
      SYSTEM_ROLES.USER,
    );
    const newUser = await this.userService.create({
      ...dto,
      roleId: defaultRole.id,
      password: hashedPassword,
      isEmailVerified: false,
      emailVerificationToken: hashToken(otp),
      emailVerificationExpires: new Date(Date.now() + 15 * 60 * 1000),
    });

    this.eventEmitter.emit(
      'user.registered',
      new UserRegisteredEvent(newUser.id, newUser.email, newUser.name, otp),
    );

    return newUser;
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<{ message: string }> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      throw new BadRequestException('Mã xác nhận không hợp lệ');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Tài khoản đã được kích hoạt');
    }

    if (!user.emailVerificationToken || !user.emailVerificationExpires) {
      throw new BadRequestException('Mã xác nhận không hợp lệ');
    }

    if (user.emailVerificationExpires < new Date()) {
      throw new BadRequestException(
        'Mã xác nhận đã hết hạn, vui lòng yêu cầu gửi lại',
      );
    }

    const allowed = await this.userService.reserveVerificationAttempt(
      user.id,
      MAX_VERIFY_ATTEMPTS,
    );
    if (!allowed) {
      throw new BadRequestException(
        'Bạn đã nhập sai quá nhiều lần, vui lòng yêu cầu gửi lại mã mới',
      );
    }

    if (!safeEqual(hashToken(dto.code), user.emailVerificationToken)) {
      throw new BadRequestException('Mã xác nhận không hợp lệ');
    }

    await this.userService.markEmailAsVerified(user.id);
    return { message: 'Kích hoạt tài khoản thành công' };
  }

  async resendVerificationCode(
    dto: ResendVerificationDto,
  ): Promise<{ message: string }> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user || user.isEmailVerified) {
      return {
        message: 'Nếu email tồn tại và chưa xác thực, mã mới đã được gửi',
      };
    }

    const otp = generateOtp();
    await this.userService.setEmailVerificationToken(
      user.id,
      hashToken(otp),
      new Date(Date.now() + 15 * 60 * 1000),
    );

    this.eventEmitter.emit(
      'auth.verification-resend',
      new UserRegisteredEvent(user.id, user.email, user.name, otp),
    );

    return {
      message: 'Nếu email tồn tại và chưa xác thực, mã mới đã được gửi',
    };
  }

  async login(user: User) {
    if (!user.isEmailVerified) {
      throw new ForbiddenException(
        'Vui lòng xác thực email trước khi đăng nhập',
      );
    }
    const tokens = this.generateTokens(user.id, user.email, user.roleId);
    await this.userService.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  async authentication(email: string, password: string): Promise<User | null> {
    const user = await this.userService.findByEmail(email);
    if (!user || !user.password) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      return {
        message: 'Nếu email tồn tại, link đặt lại mật khẩu đã được gửi',
      };
    }

    const rawToken = randomBytes(32).toString('hex');
    await this.userService.setPasswordResetToken(
      user.id,
      hashToken(rawToken),
      new Date(Date.now() + 30 * 60 * 1000),
    );

    this.eventEmitter.emit('auth.password-forgot', {
      email: user.email,
      name: user.name,
      token: rawToken,
    });
    return { message: 'Nếu email tồn tại, link đặt lại mật khẩu đã được gửi' };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user || !user.passwordResetToken || !user.passwordResetExpires) {
      throw new BadRequestException('Token không hợp lệ');
    }

    if (user.passwordResetExpires < new Date()) {
      throw new BadRequestException('Token đã hết hạn, vui lòng yêu cầu lại');
    }

    const isMatching = hashToken(dto.token) === user.passwordResetToken;
    if (!isMatching) {
      throw new BadRequestException('Token không hợp lệ');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.userService.resetPassword(user.id, hashedPassword);
    await this.tokenBlacklistService.revokeAllForUser(user.id);
    return { message: 'Đặt lại mật khẩu thành công' };
  }

  async logout(accessToken?: string, refreshToken?: string): Promise<void> {
    const accessPayload = this.tryVerify(accessToken, 'JWT_SECRET');
    const refreshPayload = this.tryVerify(refreshToken, 'JWT_REFRESH_SECRET');

    const userIds = new Set<number>();
    if (accessPayload) userIds.add(accessPayload.sub);
    if (refreshPayload) userIds.add(refreshPayload.sub);

    for (const userId of userIds) {
      await this.userService.updateRefreshToken(userId, null);
      await this.tokenBlacklistService.revokeAllForUser(userId);
    }
  }

  private tryVerify(
    token: string | undefined,
    secretKey: 'JWT_SECRET' | 'JWT_REFRESH_SECRET',
  ): JwtPayload | null {
    if (!token) return null;
    try {
      return this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>(secretKey),
      });
    } catch {
      return null;
    }
  }

  async getProfile(userId: number) {
    const user = await this.userService.getByIdOrFail(userId);
    const role = await this.rbacService.getRoleOrFail(user.roleId);
    const permissions = await this.rbacService.getPermissionsByRoleId(
      user.roleId,
    );

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      isEmailVerified: user.isEmailVerified,
      role: { id: role.id, name: role.name },
      permissions,
      createdAt: user.createdAt,
    };
  }

  async refreshTokens(refreshToken: string | undefined): Promise<TokenPair> {
    if (!refreshToken) {
      throw new UnauthorizedException('Thiếu refresh token');
    }

    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException(
        'Refresh token không hợp lệ hoặc đã hết hạn',
      );
    }

    const user = await this.userService.findById(payload.sub);
    if (!user || !user.currentHashedRefreshToken) {
      throw new UnauthorizedException('Phiên đăng nhập đã kết thúc');
    }

    const incomingHash = this.userService.hashToken(refreshToken);

    if (incomingHash === user.currentHashedRefreshToken) {
      const tokens = this.generateTokens(user.id, user.email, user.roleId);
      const won = await this.userService.rotateRefreshToken(
        user.id,
        incomingHash,
        this.userService.hashToken(tokens.refreshToken),
      );
      return won ? tokens : null;
    }

    if (this.isWithinGrace(user, incomingHash)) {
      return null;
    }

    this.logger.warn(
      `Refresh token bị dùng lại, thu hồi phiên của userId=${user.id}`,
    );
    await this.userService.revokeRefreshTokens(user.id);
    throw new UnauthorizedException(
      'Phát hiện refresh token đã bị sử dụng lại — vui lòng đăng nhập lại',
    );
  }

  private isWithinGrace(user: User, incomingHash: string): boolean {
    return (
      !!user.previousRefreshTokenHash &&
      !!user.previousRefreshRotatedAt &&
      user.previousRefreshTokenHash === incomingHash &&
      Date.now() - user.previousRefreshRotatedAt.getTime() <= REFRESH_GRACE_MS
    );
  }

  private generateTokens(userId: number, email: string, roleId: number) {
    const payload = { sub: userId, email, roleId, jti: uuidv4() };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    });
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });
    return { accessToken, refreshToken };
  }
}
