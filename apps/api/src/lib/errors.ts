/** Typed application errors mapped to HTTP responses by the error middleware. */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const BadRequest = (message = 'Bad request', details?: unknown) =>
  new AppError(400, 'bad_request', message, details);
export const Unauthorized = (message = 'Authentication required') =>
  new AppError(401, 'unauthorized', message);
export const Forbidden = (message = 'You do not have access to this resource') =>
  new AppError(403, 'forbidden', message);
export const NotFound = (message = 'Not found') => new AppError(404, 'not_found', message);
export const Conflict = (message = 'Conflict', details?: unknown) =>
  new AppError(409, 'conflict', message, details);
export const TooManyRequests = (message = 'Too many requests') =>
  new AppError(429, 'too_many_requests', message);
export const Locked = (message = 'Account locked') => new AppError(423, 'locked', message);
