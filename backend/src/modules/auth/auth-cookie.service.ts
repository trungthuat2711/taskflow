import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';
import { TokenPair } from './interfaces/token-pair.interface';
import {
  ACCESS_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE_MS,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_STATE_COOKIE_PATH,
  OAUTH_STATE_MAX_AGE_MS,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
} from './auth.constants';

@Injectable()
export class AuthCookieService {
  private readonly isProduction: boolean;
  private readonly domain: string | undefined;

  constructor(configService: ConfigService) {
    this.isProduction = configService.get<string>('NODE_ENV') === 'production';
    this.domain = configService.get<string>('COOKIE_DOMAIN') || undefined;
  }

  private get baseOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'lax',
      domain: this.domain,
    };
  }

  setAuthCookies(res: Response, tokens: TokenPair): void {
    res.cookie(ACCESS_COOKIE_NAME, tokens.accessToken, {
      ...this.baseOptions,
      path: '/',
      maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
      ...this.baseOptions,
      path: REFRESH_COOKIE_PATH,
      maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
  }

  clearAuthCookies(res: Response): void {
    res.clearCookie(ACCESS_COOKIE_NAME, { ...this.baseOptions, path: '/' });
    res.clearCookie(REFRESH_COOKIE_NAME, {
      ...this.baseOptions,
      path: REFRESH_COOKIE_PATH,
    });
  }

  setOAuthStateCookie(res: Response, state: string): void {
    res.cookie(OAUTH_STATE_COOKIE_NAME, state, {
      ...this.baseOptions,
      path: OAUTH_STATE_COOKIE_PATH,
      maxAge: OAUTH_STATE_MAX_AGE_MS,
    });
  }

  clearOAuthStateCookie(res: Response): void {
    res.clearCookie(OAUTH_STATE_COOKIE_NAME, {
      ...this.baseOptions,
      path: OAUTH_STATE_COOKIE_PATH,
    });
  }
}
