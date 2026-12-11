import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../modules/rbac/rbac.constants';
import { RbacService } from '../../modules/rbac/rbac.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  private readonly logger = new Logger(PermissionsGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly rbacService: RbacService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<PermissionCode[] | undefined>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required || required.length === 0) {
      this.logger.error('Route dùng PermissionsGuard nhưng thiếu @RequirePermissions()');
      return false;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      this.logger.error('PermissionsGuard chạy khi chưa có req.user (thiếu JwtAuthGuard phía trước?)');
      return false;
    }

    const granted = new Set(await this.rbacService.getPermissionsByRoleId(user.roleId));
    const missing = required.filter((code) => !granted.has(code));

    if (missing.length > 0) {
      this.logger.warn(`Từ chối userId=${user.userId} (roleId=${user.roleId}), thiếu: ${missing.join(', ')}`);
      throw new ForbiddenException('Bạn không có quyền thực hiện hành động này');
    }
    return true;
  }
}