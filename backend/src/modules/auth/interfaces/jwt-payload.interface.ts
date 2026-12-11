export interface JwtPayload {
  sub: number;
  email: string;
  roleId: number;
  jti: string;
  iat: number;
  exp: number;
}