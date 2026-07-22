import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodTypeAny, type output } from 'zod';
import { BadRequest } from './errors.js';

/** Wrap an async route handler so thrown errors reach the error middleware. */
export function asyncHandler<T extends Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as T, res, next)).catch(next);
  };
}

/** Parse & validate a payload with a zod schema, throwing a 400 on failure. */
export function validate<S extends ZodTypeAny>(schema: S, data: unknown): output<S> {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      throw BadRequest('Validation failed', err.flatten().fieldErrors);
    }
    throw err;
  }
}

export function paginationParams(req: Request): { page: number; pageSize: number; skip: number } {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
  return { page, pageSize, skip: (page - 1) * pageSize };
}
