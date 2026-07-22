import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@dewroute/shared';
import { Roles } from '@dewroute/shared';
import { Forbidden, Unauthorized } from '../lib/errors.js';
import { verifyAccessToken } from '../lib/tokens.js';

export interface AuthContext {
  id: string;
  hashId: string;
  role: Role;
  institutionId: string | null;
}

// Augment Express Request with the authenticated user.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthContext;
    }
  }
}

/** Require a valid access token. Attaches req.user. */
export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw Unauthorized();
  const token = header.slice(7);
  try {
    const claims = verifyAccessToken(token);
    req.user = {
      id: claims.sub,
      hashId: claims.hashId,
      role: claims.role,
      institutionId: claims.institutionId,
    };
    next();
  } catch {
    throw Unauthorized('Invalid or expired token');
  }
}

/** Require the authenticated user to hold one of the given roles. */
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw Unauthorized();
    if (!roles.includes(req.user.role)) throw Forbidden();
    next();
  };
}

/** Convenience guards. */
export const requireSuperAdmin = requireRole(Roles.SUPER_ADMIN);
export const requireInstitutionUser = requireRole(
  Roles.INSTITUTION_ADMIN,
  Roles.STAFF,
  Roles.DELIVERY_PARTNER,
);

/**
 * Resolve the tenant scope for the current request. Super admin has no tenant
 * (null); everyone else is bound to their own institution — NEVER from client
 * input. Throws if a non-super-admin somehow lacks an institution.
 */
export function tenantId(req: Request): string {
  if (!req.user) throw Unauthorized();
  if (req.user.role === Roles.SUPER_ADMIN) {
    throw Forbidden('This action requires an institution context');
  }
  if (!req.user.institutionId) throw Forbidden('No institution bound to this user');
  return req.user.institutionId;
}
