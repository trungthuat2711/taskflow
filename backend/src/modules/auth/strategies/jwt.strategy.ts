import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { TokenBlacklistService } from '../../token-blacklist/token-blacklist.service';
import { Request } from 'express';
import { ACCESS_COOKIE_NAME } from '../auth.constants';
import { ConfigService } from '@nestjs/config';

const cookieExtractor = (req: Request): string | null => {
  return req?.cookies?.[ACCESS_COOKIE_NAME] ?? null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly tokenBlacklistService: TokenBlacklistService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        cookieExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') as string,
    });
  }

  async validate(payload: JwtPayload) {
    const revoked = await this.tokenBlacklistService.isRevoked(payload);
    if (revoked) {
      throw new UnauthorizedException('Token đã bị thu hồi');
    }

    return {
      userId: payload.sub,
      email: payload.email,
      roleId: payload.roleId,
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
