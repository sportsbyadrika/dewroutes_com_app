import { Router } from 'express';
import {
  adminCreateSchema,
  institutionCreateSchema,
  institutionUpdateSchema,
} from '@dewroute/shared';
import { asyncHandler, paginationParams, validate } from '../lib/http.js';
import { NotFound } from '../lib/errors.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import { prisma } from '../db.js';
import {
  computeSaaSStatus,
  createInstitution,
  createInstitutionAdmin,
  resetUserPassword,
} from '../services/institutions.js';

export const institutionsRouter = Router();

institutionsRouter.use(authenticate, requireSuperAdmin);

function publicInstitution(i: {
  hashId: string;
  name: string;
  contactMobile: string | null;
  contactEmail: string | null;
  plan: string;
  status: string;
  validFrom: Date;
  validTo: Date | null;
  graceDays: number;
  createdAt: Date;
}) {
  return {
    hashId: i.hashId,
    name: i.name,
    contactMobile: i.contactMobile,
    contactEmail: i.contactEmail,
    plan: i.plan,
    validFrom: i.validFrom,
    validTo: i.validTo,
    graceDays: i.graceDays,
    createdAt: i.createdAt,
    saas: computeSaaSStatus(i),
  };
}

institutionsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip } = paginationParams(req);
    const q = (req.query.q as string) || undefined;
    const where = {
      isActive: true,
      ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}),
    };
    const [rows, total] = await Promise.all([
      prisma.institution.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: pageSize }),
      prisma.institution.count({ where }),
    ]);
    res.json({ data: rows.map(publicInstitution), total, page, pageSize });
  }),
);

institutionsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = validate(institutionCreateSchema, req.body);
    const result = await createInstitution(body, req.user!.id, req.ip);
    res.status(201).json(result);
  }),
);

institutionsRouter.get(
  '/:hash',
  asyncHandler(async (req, res) => {
    const inst = await prisma.institution.findUnique({ where: { hashId: req.params.hash } });
    if (!inst || !inst.isActive) throw NotFound('Institution not found');
    const admins = await prisma.user.findMany({
      where: { institutionId: inst.id, role: 'institution_admin', isActive: true },
      select: { hashId: true, name: true, mobile: true, email: true, lockedUntil: true },
    });
    res.json({ ...publicInstitution(inst), admins });
  }),
);

institutionsRouter.patch(
  '/:hash',
  asyncHandler(async (req, res) => {
    const body = validate(institutionUpdateSchema, req.body);
    const inst = await prisma.institution.findUnique({ where: { hashId: req.params.hash } });
    if (!inst || !inst.isActive) throw NotFound('Institution not found');
    const updated = await prisma.institution.update({
      where: { id: inst.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.contactMobile !== undefined ? { contactMobile: body.contactMobile || null } : {}),
        ...(body.contactEmail !== undefined ? { contactEmail: body.contactEmail || null } : {}),
        ...(body.address !== undefined ? { address: body.address || null } : {}),
        ...(body.gstNumber !== undefined ? { gstNumber: body.gstNumber || null } : {}),
        ...(body.invoicePrefix !== undefined ? { invoicePrefix: body.invoicePrefix } : {}),
        ...(body.plan !== undefined ? { plan: body.plan } : {}),
        ...(body.validFrom !== undefined ? { validFrom: new Date(body.validFrom) } : {}),
        ...(body.validTo !== undefined ? { validTo: new Date(body.validTo) } : {}),
        ...(body.graceDays !== undefined ? { graceDays: body.graceDays } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
    res.json(publicInstitution(updated));
  }),
);

institutionsRouter.delete(
  '/:hash',
  asyncHandler(async (req, res) => {
    const inst = await prisma.institution.findUnique({ where: { hashId: req.params.hash } });
    if (!inst || !inst.isActive) throw NotFound('Institution not found');
    await prisma.institution.update({
      where: { id: inst.id },
      data: { isActive: false, deletedAt: new Date(), status: 'suspended' },
    });
    res.json({ ok: true });
  }),
);

/* ----------------------------- Admins ---------------------------------- */

institutionsRouter.post(
  '/:hash/admins',
  asyncHandler(async (req, res) => {
    const body = validate(adminCreateSchema, req.body);
    const inst = await prisma.institution.findUnique({ where: { hashId: req.params.hash } });
    if (!inst || !inst.isActive) throw NotFound('Institution not found');
    const result = await createInstitutionAdmin(inst.id, body, req.user!.id);
    res.status(201).json(result);
  }),
);

institutionsRouter.post(
  '/admins/:userHash/reset-password',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { hashId: req.params.userHash } });
    if (!user) throw NotFound('User not found');
    const tempPassword = await resetUserPassword(user.id, req.user!.id);
    res.json({ tempPassword });
  }),
);

institutionsRouter.post(
  '/admins/:userHash/unlock',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { hashId: req.params.userHash } });
    if (!user) throw NotFound('User not found');
    await prisma.user.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null } });
    res.json({ ok: true });
  }),
);
