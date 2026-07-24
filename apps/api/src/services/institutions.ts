import { addYears } from 'date-fns';
import { InstitutionStatuses, type InstitutionCreateInput } from '@dewroute/shared';
import { prisma } from '../db.js';
import { newHashId } from '../lib/hashid.js';
import { hashPassword, normaliseMobile } from './auth.js';
import { generateOpaqueToken } from '../lib/tokens.js';
import { Conflict } from '../lib/errors.js';
import { audit } from './audit.js';

export interface SaaSStatus {
  status: string;
  effective: 'active' | 'grace' | 'expired';
  validTo: string | null;
  graceUntil: string | null;
  daysRemaining: number | null;
}

/** Derive the live SaaS status of an institution from its dates + stored status. */
export function computeSaaSStatus(inst: {
  status: string;
  validTo: Date | null;
  graceDays: number;
}): SaaSStatus {
  const now = Date.now();
  if (inst.status === InstitutionStatuses.SUSPENDED) {
    return { status: inst.status, effective: 'expired', validTo: inst.validTo?.toISOString() ?? null, graceUntil: null, daysRemaining: 0 };
  }
  if (!inst.validTo) {
    return { status: inst.status, effective: 'active', validTo: null, graceUntil: null, daysRemaining: null };
  }
  const validTo = inst.validTo.getTime();
  const graceUntil = validTo + inst.graceDays * 86_400_000;
  const dayMs = 86_400_000;
  if (now <= validTo) {
    return {
      status: inst.status,
      effective: 'active',
      validTo: inst.validTo.toISOString(),
      graceUntil: new Date(graceUntil).toISOString(),
      daysRemaining: Math.ceil((validTo - now) / dayMs),
    };
  }
  if (now <= graceUntil) {
    return {
      status: inst.status,
      effective: 'grace',
      validTo: inst.validTo.toISOString(),
      graceUntil: new Date(graceUntil).toISOString(),
      daysRemaining: Math.ceil((graceUntil - now) / dayMs),
    };
  }
  return { status: InstitutionStatuses.EXPIRED, effective: 'expired', validTo: inst.validTo.toISOString(), graceUntil: new Date(graceUntil).toISOString(), daysRemaining: 0 };
}

export interface CreateResult {
  institutionHashId: string;
  adminTempPassword?: string;
  adminMobile?: string;
}

/** Create an institution and (optionally) its first Institution Admin atomically. */
export async function createInstitution(
  input: InstitutionCreateInput,
  actorId: string,
  ip?: string,
): Promise<CreateResult> {
  const validFrom = input.validFrom ? new Date(input.validFrom) : new Date();
  const validTo = input.validTo ? new Date(input.validTo) : addYears(validFrom, 1);

  const result = await prisma.$transaction(async (tx) => {
    const institution = await tx.institution.create({
      data: {
        hashId: newHashId('inst'),
        name: input.name,
        contactMobile: input.contactMobile || null,
        contactEmail: input.contactEmail || null,
        address: input.address || null,
        gstNumber: input.gstNumber || null,
        invoicePrefix: input.invoicePrefix || 'INV',
        plan: input.plan || 'growth',
        validFrom,
        validTo,
        graceDays: input.graceDays ?? 7,
        status: InstitutionStatuses.ACTIVE,
      },
    });

    let adminTempPassword: string | undefined;
    let adminMobile: string | undefined;
    if (input.adminName && input.adminMobile) {
      const mobile = normaliseMobile(input.adminMobile);
      const existing = await tx.user.findFirst({ where: { institutionId: institution.id, mobile } });
      if (existing) throw Conflict('An admin with this mobile already exists');
      // temporary password (admin should reset). Return once to super admin.
      adminTempPassword = generateOpaqueToken(6).token.slice(0, 10);
      adminMobile = mobile;
      await tx.user.create({
        data: {
          hashId: newHashId('usr'),
          institutionId: institution.id,
          name: input.adminName,
          mobile,
          passwordHash: await hashPassword(adminTempPassword),
          role: 'institution_admin',
          preferredLanguage: 'en',
          createdById: actorId,
        },
      });
    }

    return { institution, adminTempPassword, adminMobile };
  });

  await audit({
    institutionId: result.institution.id,
    actorId,
    action: 'institution.created',
    entity: 'Institution',
    entityId: result.institution.id,
    after: { name: result.institution.name },
    ip,
  });

  return {
    institutionHashId: result.institution.hashId,
    adminTempPassword: result.adminTempPassword,
    adminMobile: result.adminMobile,
  };
}

/** Create an Institution Admin for an existing institution. Returns a temp password. */
export async function createInstitutionAdmin(
  institutionId: string,
  data: { name: string; mobile: string; email?: string; preferredLanguage?: string },
  actorId: string,
): Promise<{ userHashId: string; tempPassword: string }> {
  const mobile = normaliseMobile(data.mobile);
  const existing = await prisma.user.findFirst({ where: { institutionId, mobile } });
  if (existing) throw Conflict('A user with this mobile already exists in this institution');
  const tempPassword = generateOpaqueToken(6).token.slice(0, 10);
  const user = await prisma.user.create({
    data: {
      hashId: newHashId('usr'),
      institutionId,
      name: data.name,
      mobile,
      email: data.email || null,
      passwordHash: await hashPassword(tempPassword),
      role: 'institution_admin',
      preferredLanguage: data.preferredLanguage || 'en',
      createdById: actorId,
    },
  });
  await audit({ institutionId, actorId, action: 'institution_admin.created', entity: 'User', entityId: user.id });
  return { userHashId: user.hashId, tempPassword };
}

/** Reset an institution admin's password (super admin action). Returns temp password. */
export async function resetUserPassword(userId: string, actorId: string): Promise<string> {
  const tempPassword = generateOpaqueToken(6).token.slice(0, 10);
  const passwordHash = await hashPassword(tempPassword);
  const user = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, failedAttempts: 0, lockedUntil: null },
  });
  await prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
  await audit({ institutionId: user.institutionId, actorId, action: 'user.password_reset', entity: 'User', entityId: userId });
  return tempPassword;
}
