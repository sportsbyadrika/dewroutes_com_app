import { Router } from 'express';
import { leadCreateSchema, leadUpdateSchema } from '@dewroute/shared';
import { asyncHandler, paginationParams, validate } from '../lib/http.js';
import { BadRequest } from '../lib/errors.js';
import { config } from '../config.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import { publicFormLimiter } from '../middleware/rateLimit.js';
import { captchaProvider } from '../providers/captcha.js';
import { convertLead, createLead, getLeadByHash, listLeads, updateLead } from '../services/leads.js';

/* -------- Public (unauthenticated) lead capture from the marketing site -------- */
export const publicLeadsRouter = Router();

publicLeadsRouter.post(
  '/',
  publicFormLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(leadCreateSchema, req.body);
    if (config.CAPTCHA_PROVIDER !== 'mock') {
      const ok = await captchaProvider.verify(body.captchaToken ?? '', req.ip);
      if (!ok) throw BadRequest('Captcha verification failed');
    }
    const lead = await createLead(body, 'website');
    res.status(201).json({ ok: true, hashId: lead.hashId });
  }),
);

/* ---------------------- Super-admin leads pipeline ---------------------- */
export const leadsRouter = Router();
leadsRouter.use(authenticate, requireSuperAdmin);

function publicLead(l: {
  hashId: string;
  name: string;
  businessName: string;
  mobile: string;
  email: string | null;
  industry: string;
  city: string | null;
  size: string | null;
  enquiryType: string;
  message: string | null;
  status: string;
  quotedRate: unknown;
  notes: string | null;
  source: string;
  convertedInstitutionId: string | null;
  createdAt: Date;
}) {
  return {
    hashId: l.hashId,
    name: l.name,
    businessName: l.businessName,
    mobile: l.mobile,
    email: l.email,
    industry: l.industry,
    city: l.city,
    size: l.size,
    enquiryType: l.enquiryType,
    message: l.message,
    status: l.status,
    quotedRate: l.quotedRate ? Number(l.quotedRate) : null,
    notes: l.notes,
    source: l.source,
    converted: Boolean(l.convertedInstitutionId),
    createdAt: l.createdAt,
  };
}

leadsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip } = paginationParams(req);
    const { data, total } = await listLeads({
      status: (req.query.status as string) || undefined,
      q: (req.query.q as string) || undefined,
      skip,
      take: pageSize,
    });
    res.json({ data: data.map(publicLead), total, page, pageSize });
  }),
);

leadsRouter.get(
  '/:hash',
  asyncHandler(async (req, res) => {
    const lead = await getLeadByHash(req.params.hash);
    res.json(publicLead(lead));
  }),
);

leadsRouter.patch(
  '/:hash',
  asyncHandler(async (req, res) => {
    const body = validate(leadUpdateSchema, req.body);
    const lead = await updateLead(req.params.hash, body);
    res.json(publicLead(lead));
  }),
);

leadsRouter.post(
  '/:hash/convert',
  asyncHandler(async (req, res) => {
    const result = await convertLead(req.params.hash, req.user!.id);
    res.status(201).json(result);
  }),
);
