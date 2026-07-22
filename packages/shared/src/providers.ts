import type { Language } from './enums.js';

/**
 * Provider interfaces. Every external integration lives behind one of these so
 * the app runs end-to-end with MOCK adapters and zero real secrets. Concrete
 * adapters (Razorpay, Chatico, Turnstile, HDFC, ONDC) are selected via env.
 */

/* ------------------------------- Payments -------------------------------- */

export interface CreatePaymentLinkInput {
  amount: number; // in major currency units (INR rupees)
  currency: string; // 'INR'
  invoiceRef: string; // opaque invoice hash id
  customer: { name: string; mobile: string; email?: string | null };
  description: string;
  callbackUrl: string;
}

export interface CreatePaymentLinkResult {
  url: string;
  providerRef: string;
}

export type PaymentStatus = 'created' | 'paid' | 'failed' | 'expired' | 'cancelled';

export interface WebhookVerifyResult {
  valid: boolean;
  event: string;
  providerRef: string;
  status: PaymentStatus;
  amount?: number;
}

export interface PaymentProvider {
  readonly name: string;
  createPaymentLink(input: CreatePaymentLinkInput): Promise<CreatePaymentLinkResult>;
  verifyWebhook(headers: Record<string, string>, rawBody: string): WebhookVerifyResult;
  getPaymentStatus(providerRef: string): Promise<PaymentStatus>;
}

/* ------------------------------- Messaging ------------------------------- */

export type MessageChannel = 'whatsapp' | 'sms' | 'email';
export type DeliveryStatusExternal = 'queued' | 'sent' | 'delivered' | 'read' | 'failed';

export interface SendTemplateInput {
  to: string;
  templateName: string;
  language: Language;
  variables: Array<string | number>;
  mediaUrl?: string;
}

export interface SendOtpInput {
  to: string;
  otp: string;
  channel: MessageChannel;
  language?: Language;
}

export interface MessagingResult {
  providerMessageId: string;
  status: DeliveryStatusExternal;
}

export interface MessagingProvider {
  readonly name: string;
  sendTemplate(input: SendTemplateInput): Promise<MessagingResult>;
  sendOtp(input: SendOtpInput): Promise<MessagingResult>;
  getStatus(providerMessageId: string): Promise<DeliveryStatusExternal>;
}

/* -------------------------------- Captcha -------------------------------- */

export interface CaptchaProvider {
  readonly name: string;
  verify(token: string, remoteIp?: string): Promise<boolean>;
}

/* --------------------------- ONDC / Beckn seam --------------------------- */
/**
 * Reserved seam only — DO NOT implement network calls, signing, or registry
 * logic in Phase 1. A future OndcAdapter maps our decoupled domain entities to
 * Beckn's search→select→init→confirm→status→track→cancel/update→rating flow.
 * See docs/ONDC-READINESS.md.
 */
export interface OndcAdapter {
  readonly name: string;
  // Intentionally left as a stub. Methods to be defined when ONDC is scoped.
}
