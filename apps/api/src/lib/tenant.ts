import { prisma } from '../db.js';
import { NotFound } from './errors.js';

/**
 * Tenant-scoping helpers (defense-in-depth). Every business query must be
 * filtered by the institutionId derived from the authenticated token — never
 * from client input. These helpers make that hard to forget.
 */

/** Merge a tenant filter into a Prisma `where` object. */
export function scoped<T extends object>(institutionId: string, where?: T): T & { institutionId: string } {
  return { ...(where ?? ({} as T)), institutionId };
}

type HashModel = {
  findFirst: (args: { where: { hashId: string; institutionId: string; isActive?: boolean } }) => Promise<unknown>;
};

/**
 * Resolve a record by its opaque hashId AND assert it belongs to the tenant.
 * Throws 404 (not 403) so a wrong-tenant hash is indistinguishable from a
 * non-existent one — no cross-tenant existence leak.
 */
export async function findOwnedByHash<R>(
  model: HashModel,
  hashId: string,
  institutionId: string,
  opts: { activeOnly?: boolean } = { activeOnly: true },
): Promise<R> {
  const record = (await model.findFirst({
    where: {
      hashId,
      institutionId,
      ...(opts.activeOnly ? { isActive: true } : {}),
    },
  })) as R | null;
  if (!record) throw NotFound();
  return record;
}

/** Convenience accessors for the commonly-scoped models. */
export const tenantModels = {
  product: prisma.product,
  category: prisma.category,
  unit: prisma.unit,
  customer: prisma.customer,
  customerType: prisma.customerType,
  route: prisma.route,
  vehicle: prisma.vehicle,
  deliveryPartner: prisma.deliveryPartner,
};
