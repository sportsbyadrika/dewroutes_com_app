import { z } from 'zod';
import { ALL_LANGUAGES, ALL_ROLES, EnquiryTypes, LeadStatuses } from './enums.js';

/** Indian mobile in E.164-ish form: optional +91 then 10 digits starting 6-9. */
export const mobileSchema = z
  .string()
  .trim()
  .regex(/^(?:\+?91)?[6-9]\d{9}$/, 'Enter a valid Indian mobile number');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const languageSchema = z.enum(ALL_LANGUAGES as [string, ...string[]]);
export const roleSchema = z.enum(ALL_ROLES as [string, ...string[]]);

/* -------------------------------- Auth ---------------------------------- */

export const loginSchema = z.object({
  mobile: mobileSchema,
  password: z.string().min(1, 'Password is required'),
  captchaToken: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  preferredLanguage: languageSchema.optional(),
});

export const forgotPasswordSchema = z.object({
  mobile: mobileSchema,
  captchaToken: z.string().optional(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  newPassword: passwordSchema,
});

export const requestOtpSchema = z.object({
  mobile: mobileSchema,
  purpose: z.enum(['login', 'reset']).default('reset'),
});

export const verifyOtpSchema = z.object({
  mobile: mobileSchema,
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
  purpose: z.enum(['login', 'reset']).default('reset'),
});

/* -------------------------------- Leads --------------------------------- */

export const leadCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  businessName: z.string().trim().min(1, 'Business name is required').max(160),
  mobile: mobileSchema,
  email: z.string().trim().email().optional().or(z.literal('')),
  industry: z.string().trim().min(1, 'Industry is required').max(60),
  city: z.string().trim().max(80).optional().or(z.literal('')),
  size: z.string().trim().max(80).optional().or(z.literal('')),
  enquiryType: z
    .enum([EnquiryTypes.DEMO, EnquiryTypes.PRICING, EnquiryTypes.BOTH])
    .default(EnquiryTypes.BOTH),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
  preferredContactTime: z.string().trim().max(80).optional().or(z.literal('')),
  captchaToken: z.string().optional(),
});

export const leadUpdateSchema = z.object({
  status: z
    .enum([
      LeadStatuses.NEW,
      LeadStatuses.CONTACTED,
      LeadStatuses.DEMO,
      LeadStatuses.QUOTED,
      LeadStatuses.WON,
      LeadStatuses.LOST,
    ])
    .optional(),
  quotedRate: z.number().nonnegative().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  notes: z.string().max(4000).optional().nullable(),
});

/* ---------------------------- Institutions ------------------------------ */

export const institutionCreateSchema = z.object({
  name: z.string().trim().min(1).max(160),
  contactMobile: mobileSchema.optional().or(z.literal('')),
  contactEmail: z.string().trim().email().optional().or(z.literal('')),
  address: z.string().trim().max(400).optional().or(z.literal('')),
  gstNumber: z.string().trim().max(20).optional().or(z.literal('')),
  invoicePrefix: z.string().trim().max(20).default('INV'),
  plan: z.string().trim().max(40).default('growth'),
  validFrom: z.string().datetime().optional(),
  validTo: z.string().datetime().optional(),
  graceDays: z.number().int().min(0).max(90).default(7),
  // First institution admin (created together)
  adminName: z.string().trim().min(1).max(120).optional(),
  adminMobile: mobileSchema.optional(),
});

export const institutionUpdateSchema = institutionCreateSchema
  .omit({ adminName: true, adminMobile: true })
  .partial()
  .extend({
    status: z.enum(['active', 'suspended', 'expired']).optional(),
  });

export const adminCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  mobile: mobileSchema,
  email: z.string().trim().email().optional().or(z.literal('')),
  preferredLanguage: languageSchema.default('en'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type InstitutionCreateInput = z.infer<typeof institutionCreateSchema>;
