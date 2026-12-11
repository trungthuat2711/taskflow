import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from 'src/modules/auth/auth.constants';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class OriginGuard implements CanActivate {
  private readonly allowedOrigins: Set<string>;

  constructor(configService: ConfigService) {
    const frontend = new URL(
      configService.get<string>('FRONTEND_URL') as string,
    ).origin;
    const isProduction = configService.get<string>('NODE_ENV') === 'production';
    const port = configService.get<number>('PORT') ?? 4000;

    this.allowedOrigins = new Set([
      frontend,
      ...(isProduction ? [] : [`http://localhost:${port}`]),
    ]);
  }

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }
    const req = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(req.method)) {
      return true;
    }

    const origin = req.headers.origin;
    const hasAuthCookie = Boolean(
      req.cookies?.[ACCESS_COOKIE_NAME] || req.cookies?.[REFRESH_COOKIE_NAME],
    );

    if (origin !== undefined) {
      if (this.allowedOrigins.has(origin)) {
        return true;
      }
    } else if (!hasAuthCookie) {
      return true;
    }
    throw new ForbiddenException('Nguồn gửi request không hợp lệ');
  }
}
