import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';

export interface GoogleUserInfo {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
  avatarUrl: string | null;
}

const toBoolean = (value: unknown): boolean =>
  value === true || value === 'true';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID') as string,
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET') as string,
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL') as string,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ): Promise<GoogleUserInfo> {
    const raw = profile as unknown as {
      emails?: { value: string; verified?: unknown }[];
      _json?: { email_verified?: unknown };
    };

    const email = raw.emails?.[0]?.value;
    if (!email) {
      throw new UnauthorizedException('Tài khoản Google không cung cấp email');
    }

    return {
      googleId: profile.id,
      email,
      emailVerified: toBoolean(raw._json?.email_verified ?? raw.emails?.[0]?.verified),
      name: profile.displayName || email,
      avatarUrl: profile.photos?.[0]?.value ?? null,
    }
  }
}
