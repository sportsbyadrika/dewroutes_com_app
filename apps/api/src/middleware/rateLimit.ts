import rateLimit from 'express-rate-limit';

/** Tight limiter for authentication endpoints (login, reset, OTP). */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'too_many_requests', message: 'Too many attempts, try again later' } },
});

/** Limiter for public lead submission. */
export const publicFormLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'too_many_requests', message: 'Too many submissions, try again later' } },
});
