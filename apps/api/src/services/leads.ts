import { LeadStatuses, type LeadCreateInput } from '@dewroute/shared';
import { prisma } from '../db.js';
import { newHashId } from '../lib/hashid.js';
import { NotFound, Conflict } from '../lib/errors.js';
import { messagingProvider } from '../providers/messaging.js';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { createInstitution } from './institutions.js';
import { audit } from './audit.js';

export async function createLead(input: LeadCreateInput, source = 'website') {
  const lead = await prisma.lead.create({
    data: {
      hashId: newHashId('lead'),
      name: input.name,
      businessName: input.businessName,
      mobile: input.mobile,
      email: input.email || null,
      industry: input.industry,
      city: input.city || null,
      size: input.size || null,
      enquiryType: input.enquiryType,
      message: input.message || null,
      preferredContactTime: input.preferredContactTime || null,
      source,
      status: LeadStatuses.NEW,
    },
  });

  // Notify super admin (email/WhatsApp via provider; mock logs it).
  try {
    await messagingProvider.sendTemplate({
      to: config.SUPERADMIN_NOTIFY_EMAIL,
      templateName: 'lead_notification',
      language: 'en',
      variables: [lead.name, lead.businessName, lead.mobile, lead.industry, lead.enquiryType],
    });
  } catch (err) {
    logger.warn({ err }, 'Failed to notify super admin about new lead');
  }

  // Optional auto-acknowledgement to the enquirer.
  try {
    await messagingProvider.sendTemplate({
      to: lead.mobile,
      templateName: 'lead_ack',
      language: 'en',
      variables: [lead.name],
    });
  } catch (err) {
    logger.warn({ err }, 'Failed to send lead acknowledgement');
  }

  return lead;
}

interface ListParams {
  status?: string;
  q?: string;
  skip: number;
  take: number;
}

export async function listLeads({ status, q, skip, take }: ListParams) {
  const where = {
    isActive: true,
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' as const } },
            { businessName: { contains: q, mode: 'insensitive' as const } },
            { mobile: { contains: q } },
          ],
        }
      : {}),
  };
  const [data, total] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.lead.count({ where }),
  ]);
  return { data, total };
}

export async function getLeadByHash(hashId: string) {
  const lead = await prisma.lead.findUnique({ where: { hashId } });
  if (!lead || !lead.isActive) throw NotFound('Lead not found');
  return lead;
}

export async function updateLead(
  hashId: string,
  patch: { status?: string; quotedRate?: number | null; assignedToId?: string | null; notes?: string | null },
) {
  const lead = await getLeadByHash(hashId);
  return prisma.lead.update({
    where: { id: lead.id },
    data: {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.quotedRate !== undefined ? { quotedRate: patch.quotedRate } : {}),
      ...(patch.assignedToId !== undefined ? { assignedToId: patch.assignedToId } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    },
  });
}

/** One-click convert a Won lead into a new Institution (pre-filled). */
export async function convertLead(hashId: string, actorId: string) {
  const lead = await getLeadByHash(hashId);
  if (lead.convertedInstitutionId) throw Conflict('Lead already converted');

  const created = await createInstitution(
    {
      name: lead.businessName,
      contactMobile: lead.mobile,
      contactEmail: lead.email ?? '',
      invoicePrefix: 'INV',
      plan: 'growth',
      graceDays: 7,
      adminName: lead.name,
      adminMobile: lead.mobile,
    },
    actorId,
  );

  const institution = await prisma.institution.findUnique({ where: { hashId: created.institutionHashId } });
  await prisma.lead.update({
    where: { id: lead.id },
    data: { status: LeadStatuses.WON, convertedInstitutionId: institution!.id },
  });
  await audit({
    institutionId: institution!.id,
    actorId,
    action: 'lead.converted',
    entity: 'Lead',
    entityId: lead.id,
    after: { institutionHashId: created.institutionHashId },
  });

  return { institution: created, leadHashId: lead.hashId };
}
