import { Router } from 'express';
import { changePasswordSchema, updateProfileSchema } from '@dewroute/shared';
import { asyncHandler, validate } from '../lib/http.js';
import { NotFound } from '../lib/errors.js';
import { authenticate } from '../middleware/auth.js';
import { prisma } from '../db.js';
import { changePassword } from '../services/auth.js';
import { audit } from '../services/audit.js';

export const profileRouter = Router();

profileRouter.use(authenticate);

function publicUser(u: {
  hashId: string;
  name: string;
  mobile: string;
  email: string | null;
  role: string;
  institutionId: string | null;
  preferredLanguage: string;
  avatarUrl: string | null;
}) {
  return {
    hashId: u.hashId,
    name: u.name,
    mobile: u.mobile,
    email: u.email,
    role: u.role,
    institutionId: u.institutionId,
    preferredLanguage: u.preferredLanguage,
    avatarUrl: u.avatarUrl,
  };
}

profileRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) throw NotFound('User not found');
    let institution = null;
    if (user.institutionId) {
      const inst = await prisma.institution.findUnique({ where: { id: user.institutionId } });
      if (inst) {
        institution = {
          hashId: inst.hashId,
          name: inst.name,
          logoUrl: inst.logoUrl,
          status: inst.status,
          validTo: inst.validTo,
          graceDays: inst.graceDays,
        };
      }
    }
    res.json({ user: publicUser(user), institution });
  }),
);

profileRouter.patch(
  '/me',
  asyncHandler(async (req, res) => {
    const body = validate(updateProfileSchema, req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.email !== undefined ? { email: body.email || null } : {}),
        ...(body.preferredLanguage !== undefined
          ? { preferredLanguage: body.preferredLanguage }
          : {}),
      },
    });
    res.json({ user: publicUser(user) });
  }),
);

profileRouter.post(
  '/change-password',
  asyncHandler(async (req, res) => {
    const body = validate(changePasswordSchema, req.body);
    await changePassword(req.user!.id, body.currentPassword, body.newPassword);
    await audit({
      institutionId: req.user!.institutionId,
      actorId: req.user!.id,
      action: 'profile.change_password',
      entity: 'User',
      entityId: req.user!.id,
      ip: req.ip,
    });
    res.json({ ok: true });
  }),
);
