import { ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthCookieService } from "../auth-cookie.service";
import { randomBytes } from "crypto";
import { Request, Response } from "express";
import { OAUTH_STATE_COOKIE_NAME } from "../auth.constants";
import { safeEqual } from "src/common/utils/token.util";

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  constructor(private readonly authCookieService: AuthCookieService) {
    super();
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const res = context.switchToHttp().getResponse<Response>();
    const state = randomBytes(16).toString('hex');
    this.authCookieService.setOAuthStateCookie(res, state);
    return { state };
  }
}

@Injectable()
export class GoogleCallbackGuard extends AuthGuard('google') {
  constructor(private readonly authCookieService: AuthCookieService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();

    const expected = req.cookies?.[OAUTH_STATE_COOKIE_NAME];
    const received = req.query.state;
    this.authCookieService.clearOAuthStateCookie(res);

    if (typeof expected !== 'string' || typeof received !== 'string' || !safeEqual(expected, received)) {
      throw new UnauthorizedException('State không hợp lệ');
    }

    return (await super.canActivate(context)) as boolean;
  }
}