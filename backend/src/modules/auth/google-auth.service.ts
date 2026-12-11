import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RbacService } from '../rbac/rbac.service';
import { GoogleUserInfo } from './strategies/google.strategy';
import { User } from '../users/entities/user.entity';
import { SYSTEM_ROLES } from '../rbac/rbac.constants';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleAuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly rbacService: RbacService,
    private readonly configService: ConfigService,
  ) {}

  async findOrCreateUser(info: GoogleUserInfo): Promise<User> {
    if (!info.emailVerified) {
      throw new UnauthorizedException(
        'Email của tài khoản Google chưa được xác minh',
      );
    }

    const byGoogleId = await this.userService.findByGoogleId(info.googleId);
    if (byGoogleId) {
      return byGoogleId;
    }

    const byEmail = await this.userService.findByEmail(info.email);

    if (!byEmail) {
      const defaultRole = await this.rbacService.getRoleByNameOrFail(
        SYSTEM_ROLES.USER,
      );
      return this.userService.create({
        email: info.email,
        name: info.name,
        googleId: info.googleId,
        password: null,
        avatarUrl: info.avatarUrl,
        isEmailVerified: true,
        roleId: defaultRole.id,
      });
    }

    if (byEmail.googleId && byEmail.googleId !== info.googleId) {
      throw new ConflictException(
        'Email này đã liên kết với một tài khoản Google khác',
      );
    }

    const resetCredentials = !byEmail.isEmailVerified;
    return this.userService.linkGoogleAccount(
      byEmail.id,
      info.googleId,
      info.name,
      resetCredentials,
    );
  }

  frontendUrl(path: string, params: Record<string, string> = {}): string {
    const base = new URL(
      this.configService.get<string>('FRONTEND_URL') as string,
    ).origin;
    const url = new URL(path, base);
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.set(key, value),
    );
    return url.toString();
  }
}
