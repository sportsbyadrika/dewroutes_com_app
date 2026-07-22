/** Centralised, validated environment configuration. */
import 'dotenv/config';
import { z } from 'zod';

const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined ? def : v === 'true' || v === '1'));

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  API_PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string(),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5174'),

  JWT_ACCESS_SECRET: z.string().default('dev-access-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().default('dev-refresh-secret-change-me'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('30d'),
  AUTH_MAX_FAILED_ATTEMPTS: z.coerce.number().default(5),
  AUTH_LOCK_MINUTES: z.coerce.number().default(15),

  SUPERADMIN_MOBILE: z.string().default('9999999999'),
  SUPERADMIN_PASSWORD: z.string().default('Admin@12345'),

  PAYMENT_PROVIDER: z.string().default('mock'),
  RAZORPAY_KEY_ID: z.string().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(''),

  MESSAGING_PROVIDER: z.string().default('mock'),
  CHATICO_BASE_URL: z.string().optional().default(''),
  CHATICO_API_KEY: z.string().optional().default(''),
  CHATICO_TEMPLATE_BILL: z.string().default('dewroute_bill'),
  CHATICO_TEMPLATE_OTP: z.string().default('dewroute_otp'),

  CAPTCHA_PROVIDER: z.string().default('mock'),
  TURNSTILE_SITE_KEY: z.string().optional().default(''),
  TURNSTILE_SECRET: z.string().optional().default(''),

  SMTP_HOST: z.string().optional().default(''),
  SMTP_FROM: z.string().default('DewRoute <no-reply@dewroute.com>'),
  SUPERADMIN_NOTIFY_EMAIL: z.string().default('sales@dewroute.com'),

  JOB_TRIGGER_TOKEN: z.string().default('dev-job-token-change-me'),
  APP_PUBLIC_URL: z.string().default('http://localhost:5173'),
  API_PUBLIC_URL: z.string().default('http://localhost:4000'),

  USE_SECURE_COOKIES: bool(false),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

export const config = parsed.data;
export const corsOrigins = config.CORS_ORIGINS.split(',').map((s) => s.trim());
export const isProd = config.NODE_ENV === 'production';
