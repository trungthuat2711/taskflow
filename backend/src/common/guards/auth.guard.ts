import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";

// không cần dùng file này nữa
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['authorization'];
    if (!token || token !== 'Bearer secret123') {
      throw new UnauthorizedException('No token provided or invalid token');
    }
    return true;
  }
}