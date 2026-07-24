import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { prisma } from '../db.js';
import { newHashId } from '../lib/hashid.js';
import { hashPassword } from '../services/auth.js';
import { computeSaaSStatus } from '../services/institutions.js';
import { findOwnedByHash } from '../lib/tenant.js';

const app = createApp();
const SUPER_MOBILE = '9876500900';
const PASSWORD = 'Secret@123';
let token = '';
const createdInstitutionHashes: string[] = [];

async function loginToken(mobile: string, password: string) {
  const res = await request(app).post('/api/auth/login').send({ mobile, password });
  return res.body.accessToken as string;
}

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { mobile: SUPER_MOBILE } });
  await prisma.user.create({
    data: {
      hashId: newHashId(),
      name: 'Super',
      mobile: SUPER_MOBILE,
      passwordHash: await hashPassword(PASSWORD),
      role: 'super_admin',
    },
  });
  token = await loginToken(SUPER_MOBILE, PASSWORD);
});

afterAll(async () => {
  for (const h of createdInstitutionHashes) {
    const inst = await prisma.institution.findUnique({ where: { hashId: h } });
    if (inst) {
      await prisma.user.deleteMany({ where: { institutionId: inst.id } });
      await prisma.institution.delete({ where: { id: inst.id } }).catch(() => {});
    }
  }
  await prisma.user.deleteMany({ where: { mobile: SUPER_MOBILE } });
  await prisma.$disconnect();
});

describe('computeSaaSStatus', () => {
  it('is active before validTo', () => {
    const s = computeSaaSStatus({ status: 'active', validTo: new Date(Date.now() + 5 * 86400000), graceDays: 7 });
    expect(s.effective).toBe('active');
  });
  it('is grace within grace window', () => {
    const s = computeSaaSStatus({ status: 'active', validTo: new Date(Date.now() - 2 * 86400000), graceDays: 7 });
    expect(s.effective).toBe('grace');
  });
  it('is expired past grace', () => {
    const s = computeSaaSStatus({ status: 'active', validTo: new Date(Date.now() - 30 * 86400000), graceDays: 7 });
    expect(s.effective).toBe('expired');
  });
});

describe('super admin institutions + leads', () => {
  it('creates an institution with a first admin', async () => {
    const res = await request(app)
      .post('/api/institutions')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme Dairy', adminName: 'Admin One', adminMobile: '9811100011' });
    expect(res.status).toBe(201);
    expect(res.body.institutionHashId).toBeTruthy();
    expect(res.body.adminTempPassword).toBeTruthy();
    createdInstitutionHashes.push(res.body.institutionHashId);
  });

  it('blocks non-super-admin from listing institutions', async () => {
    const res = await request(app).get('/api/institutions');
    expect(res.status).toBe(401);
  });

  it('captures a public lead and lists it in the pipeline', async () => {
    const pub = await request(app)
      .post('/api/public/leads')
      .send({ name: 'Lead Person', businessName: 'Fresh Farms', mobile: '9822200022', industry: 'Dairy' });
    expect(pub.status).toBe(201);
    const leadHash = pub.body.hashId;

    const list = await request(app).get('/api/leads?q=Fresh').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.some((l: { hashId: string }) => l.hashId === leadHash)).toBe(true);

    // convert to institution
    const conv = await request(app)
      .post(`/api/leads/${leadHash}/convert`)
      .set('Authorization', `Bearer ${token}`);
    expect(conv.status).toBe(201);
    createdInstitutionHashes.push(conv.body.institution.institutionHashId);
  });
});

describe('tenant isolation', () => {
  it('findOwnedByHash does not return another tenant record', async () => {
    // two institutions
    const a = await prisma.institution.create({ data: { hashId: newHashId('inst'), name: 'Tenant A' } });
    const b = await prisma.institution.create({ data: { hashId: newHashId('inst'), name: 'Tenant B' } });
    createdInstitutionHashes.push(a.hashId, b.hashId);

    const catA = await prisma.category.create({
      data: { hashId: newHashId('cat'), institutionId: a.id, name: 'Cat A' },
    });

    // Owner (A) can read it
    const owned = await findOwnedByHash(prisma.category, catA.hashId, a.id);
    expect(owned).toBeTruthy();

    // Tenant B cannot — resolves to 404 (NotFound thrown)
    await expect(findOwnedByHash(prisma.category, catA.hashId, b.id)).rejects.toThrow();

    await prisma.category.deleteMany({ where: { institutionId: a.id } });
  });
});
