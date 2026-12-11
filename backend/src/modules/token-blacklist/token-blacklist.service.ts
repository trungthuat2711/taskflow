import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { ACCESS_TOKEN_TTL_MS } from '../auth/auth.constants';

@Injectable()
export class TokenBlacklistService {
  private readonly logger = new Logger(TokenBlacklistService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async blacklistToken(jti: string, exp: number): Promise<void> {
    const ttlMs = exp * 1000 - Date.now();
    if (ttlMs <= 0) {
      return;
    }
    await this.cacheManager.set(`bl:jti:${jti}`, 1, ttlMs);
  }

  async revokeAllForUser(userId: number): Promise<void> {
    const nowSeconds = Math.floor(Date.now() / 1000);
    await this.cacheManager.set(
      `bl:user:${userId}`,
      nowSeconds,
      ACCESS_TOKEN_TTL_MS + 60_000,
    );
  }

  async isRevoked(payload: JwtPayload): Promise<boolean> {
    try {
      const revokedToken = await this.cacheManager.get(`bl:jti:${payload.jti}`);
      if (revokedToken) {
        return true;
      }

      const revokedAt = await this.cacheManager.get<number>(
        `bl:user:${payload.sub}`,
      );
      if (
        revokedAt !== undefined &&
        revokedAt !== null &&
        payload.iat <= revokedAt
      ) {
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error(`Không kiểm tra được blacklist: ${error.message}`);
      return false;
    }
  }
}
