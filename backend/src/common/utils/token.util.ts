import { randomInt, createHash, timingSafeEqual } from 'crypto';

export function generateOtp(): string {
  return randomInt(100000, 999999).toString();
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}