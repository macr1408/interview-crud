import { createHmac } from 'node:crypto';

export interface JwtPayload {
  sub: number;
  email: string;
  iat: number;
  exp: number;
}

export function signAccessToken(
  user: Pick<{ id: number; email: string }, 'id' | 'email'>,
): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET must be configured');

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
  ).toString('base64url');

  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      iat: now,
      exp: now + 3600,
    }),
  ).toString('base64url');

  const unsigned = `${header}.${payload}`;
  const signature = createHmac('sha256', secret)
    .update(unsigned)
    .digest('base64url');

  return `${unsigned}.${signature}`;
}
