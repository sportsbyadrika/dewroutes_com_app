import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { addMinutes } from 'date-fns';
import type { Role } from '@dewroute/shared';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { BadRequest, Locked, Unauthorized } from '../lib/errors.js';
import {
  generateOpaqueToken,
  hashToken,
  signAccessToken,
  ttlToMs,
} from '../lib/tokens.js';
import { audit } from './audit.js';
import { messagingProvider } from '../providers/messaging.js';

const BCRYPT_COST = 12;

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: {
    hashId: string;
    name: string;
    role: Role;
    institutionId: string | null;
    preferredLanguage: string;
    mobile: string;
    email: string | null;
  };
}

/** Normalise an Indian mobile to its 10-digit core for lookups. */
export function normaliseMobile(mobile: string): string {
  return mobile.replace(/^\+?91/, '').replace(/\D/g, '');
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

async function issueTokens(user: {
  id: string;
  hashId: string;
  role: string;
  institutionId: string | null;
}): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = signAccessToken({
    sub: user.id,
    hashId: user.hashId,
    role: user.role as Role,
    institutionId: user.institutionId,
  });
  const { token: refreshToken, tokenHash } = generateOpaqueToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + ttlToMs(config.JWT_REFRESH_TTL)),
    },
  });
  return { accessToken, refreshToken };
}

/** Authenticate by mobile + password with lockout enforcement. */
export async function login(mobileRaw: string, password: string, ip?: string): Promise<AuthResult> {
  const mobile = normaliseMobile(mobileRaw);
  const user = await prisma.user.findFirst({
    where: { mobile, isActive: true },
  });

  // Uniform failure to avoid user enumeration.
  if (!user) throw Unauthorized('Invalid mobile or password');

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw Locked('Account locked. Try again later or contact your administrator.');
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const failedAttempts = user.failedAttempts + 1;
    const shouldLock = failedAttempts >= config.AUTH_MAX_FAILED_ATTEMPTS;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: shouldLock ? 0 : failedAttempts,
        lockedUntil: shouldLock ? addMinutes(new Date(), config.AUTH_LOCK_MINUTES) : null,
      },
    });
    if (shouldLock) {
      await audit({
        institutionId: user.institutionId,
        actorId: user.id,
        action: 'account.locked',
        entity: 'User',
        entityId: user.id,
        ip,
      });
      throw Locked('Account locked after too many attempts. Try again later.');
    }
    throw Unauthorized('Invalid mobile or password');
  }

  // Success — reset counters.
  await prisma.user.update({
    where: { id: user.id },
    data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await audit({
    institutionId: user.institutionId,
    actorId: user.id,
    action: 'auth.login',
    entity: 'User',
    entityId: user.id,
    ip,
  });

  const tokens = await issueTokens(user);
  return {
    ...tokens,
    user: {
      hashId: user.hashId,
      name: user.name,
      role: user.role as Role,
      institutionId: user.institutionId,
      preferredLanguage: user.preferredLanguage,
      mobile: user.mobile,
      email: user.email,
    },
  };
}

/** Rotate a refresh token: validate, revoke the old one, issue a new pair. */
export async function refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  const tokenHash = hashToken(refreshToken);
  const existing = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    throw Unauthorized('Invalid refresh token');
  }
  await prisma.refreshToken.update({ where: { id: existing.id }, data: { revokedAt: new Date() } });
  if (!existing.user.isActive) throw Unauthorized('Account inactive');
  return issueTokens(existing.user);
}

export async function logout(refreshToken: string): Promise<void> {
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function changePassword(userId: string, current: string, next: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Unauthorized();
  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) throw BadRequest('Current password is incorrect');
  const passwordHash = await hashPassword(next);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  // Revoke all refresh tokens on password change.
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  await audit({
    institutionId: user.institutionId,
    actorId: userId,
    action: 'auth.password_changed',
    entity: 'User',
    entityId: userId,
  });
}

const RESET_TTL_MIN = 45;

/** Create a single-use, hashed, expiring reset token. Returns the raw token. */
export async function requestPasswordReset(mobileRaw: string): Promise<string | null> {
  const mobile = normaliseMobile(mobileRaw);
  const user = await prisma.user.findFirst({ where: { mobile, isActive: true } });
  if (!user) return null; // do not reveal existence

  const { token, tokenHash } = generateOpaqueToken(32);
  await prisma.passwordReset.create({
    data: { userId: user.id, tokenHash, expiresAt: addMinutes(new Date(), RESET_TTL_MIN) },
  });
  // Notify via messaging provider (WhatsApp template in prod; logged in mock).
  await messagingProvider.sendTemplate({
    to: user.mobile,
    templateName: 'password_reset',
    language: user.preferredLanguage as 'en' | 'ml',
    variables: [user.name, token],
  });
  return token;
}

export async function performPasswordReset(token: string, newPassword: string): Promise<void> {
  const tokenHash = hashToken(token);
  const record = await prisma.passwordReset.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw BadRequest('Reset link is invalid or has expired');
  }
  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash, failedAttempts: 0, lockedUntil: null },
    }),
    prisma.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
  await audit({
    institutionId: record.user.institutionId,
    actorId: record.userId,
    action: 'auth.password_reset',
    entity: 'User',
    entityId: record.userId,
  });
}

/* --------------------------------- OTP ---------------------------------- */

const OTP_TTL_MIN = 5;
const OTP_MAX_ATTEMPTS = 5;

function randomOtp(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

export async function requestOtp(mobileRaw: string, purpose: 'login' | 'reset'): Promise<void> {
  const mobile = normaliseMobile(mobileRaw);
  const user = await prisma.user.findFirst({ where: { mobile, isActive: true } });
  if (!user) return; // silent

  // Rate-limit: reuse an unexpired code window rather than spamming.
  const recent = await prisma.otpCode.findFirst({
    where: { userId: user.id, purpose, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (recent && recent.createdAt > new Date(Date.now() - 30_000)) {
    throw BadRequest('Please wait before requesting another OTP');
  }

  const otp = randomOtp();
  await prisma.otpCode.create({
    data: {
      userId: user.id,
      otpHash: hashToken(otp),
      purpose,
      expiresAt: addMinutes(new Date(), OTP_TTL_MIN),
    },
  });
  await messagingProvider.sendOtp({ to: user.mobile, otp, channel: 'whatsapp', language: user.preferredLanguage as 'en' | 'ml' });
}

export async function verifyOtp(
  mobileRaw: string,
  otp: string,
  purpose: 'login' | 'reset',
): Promise<{ verified: boolean; resetToken?: string }> {
  const mobile = normaliseMobile(mobileRaw);
  const user = await prisma.user.findFirst({ where: { mobile, isActive: true } });
  if (!user) throw BadRequest('Invalid OTP');

  const record = await prisma.otpCode.findFirst({
    where: { userId: user.id, purpose, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!record) throw BadRequest('OTP expired or not found');
  if (record.attempts >= OTP_MAX_ATTEMPTS) throw BadRequest('Too many attempts. Request a new OTP.');

  if (record.otpHash !== hashToken(otp)) {
    await prisma.otpCode.update({ where: { id: record.id }, data: { attempts: record.attempts + 1 } });
    throw BadRequest('Invalid OTP');
  }

  await prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });

  // For reset purpose, mint a short-lived reset token the client can use next.
  if (purpose === 'reset') {
    const { token, tokenHash } = generateOpaqueToken(32);
    await prisma.passwordReset.create({
      data: { userId: user.id, tokenHash, expiresAt: addMinutes(new Date(), RESET_TTL_MIN) },
    });
    return { verified: true, resetToken: token };
  }
  return { verified: true };
}
