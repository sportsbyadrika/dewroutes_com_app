import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config.js';
import type { Role } from '@dewroute/shared';

export interface AccessTokenClaims {
  sub: string; // user id
  hashId: string;
  role: Role;
  institutionId: string | null;
}

export function signAccessToken(claims: AccessTokenClaims): string {
  return jwt.sign(claims, config.JWT_ACCESS_SECRET, {
    expiresIn: config.JWT_ACCESS_TTL,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  return jwt.verify(token, config.JWT_ACCESS_SECRET) as AccessTokenClaims;
}

/** Refresh tokens are opaque random strings; only their hash is stored. */
export function generateOpaqueToken(bytes = 48): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(bytes).toString('base64url');
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Parse a TTL string like '30d' / '15m' into milliseconds. */
export function ttlToMs(ttl: string): number {
  const m = /^(\d+)([smhd])$/.exec(ttl);
  if (!m) return 0;
  const n = Number(m[1]);
  const unit = m[2];
  return n * ({ s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit] ?? 0);
}
