import { Router } from 'express';
import {
  forgotPasswordSchema,
  loginSchema,
  requestOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from '@dewroute/shared';
import { asyncHandler, validate } from '../lib/http.js';
import { BadRequest } from '../lib/errors.js';
import { config, isProd } from '../config.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { captchaProvider } from '../providers/captcha.js';
import {
  login,
  logout,
  performPasswordReset,
  refresh,
  requestOtp,
  requestPasswordReset,
  verifyOtp,
} from '../services/auth.js';

export const authRouter = Router();

const REFRESH_COOKIE = 'dw_refresh';
const cookieOpts = {
  httpOnly: true,
  secure: config.USE_SECURE_COOKIES || isProd,
  sameSite: 'lax' as const,
  path: '/api/auth',
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(loginSchema, req.body);
    if (config.CAPTCHA_PROVIDER !== 'mock') {
      const ok = await captchaProvider.verify(body.captchaToken ?? '', req.ip);
      if (!ok) throw BadRequest('Captcha verification failed');
    }
    const result = await login(body.mobile, body.password, req.ip);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    res.json({ accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user });
  }),
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
    if (!token) throw BadRequest('Missing refresh token');
    const tokens = await refresh(token);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, cookieOpts);
    res.json(tokens);
  }),
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
    if (token) await logout(token);
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/forgot-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(forgotPasswordSchema, req.body);
    if (config.CAPTCHA_PROVIDER !== 'mock') {
      const ok = await captchaProvider.verify(body.captchaToken ?? '', req.ip);
      if (!ok) throw BadRequest('Captcha verification failed');
    }
    const token = await requestPasswordReset(body.mobile);
    // Only surface the token in non-production to ease local testing.
    res.json({ ok: true, ...(isProd ? {} : { devToken: token }) });
  }),
);

authRouter.post(
  '/reset-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(resetPasswordSchema, req.body);
    await performPasswordReset(body.token, body.newPassword);
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/otp/request',
  authLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(requestOtpSchema, req.body);
    await requestOtp(body.mobile, body.purpose);
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/otp/verify',
  authLimiter,
  asyncHandler(async (req, res) => {
    const body = validate(verifyOtpSchema, req.body);
    const result = await verifyOtp(body.mobile, body.otp, body.purpose);
    res.json(result);
  }),
);
