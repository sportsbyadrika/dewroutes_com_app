/** Roles used across the platform. Enforced by RBAC on every endpoint. */
export const Roles = {
  SUPER_ADMIN: 'super_admin',
  INSTITUTION_ADMIN: 'institution_admin',
  STAFF: 'staff',
  DELIVERY_PARTNER: 'delivery_partner',
} as const;
export type Role = (typeof Roles)[keyof typeof Roles];
export const ALL_ROLES: Role[] = Object.values(Roles);

/** Supported UI + document languages (Phase 1: English + Malayalam). */
export const Languages = {
  EN: 'en',
  ML: 'ml',
} as const;
export type Language = (typeof Languages)[keyof typeof Languages];
export const ALL_LANGUAGES: Language[] = Object.values(Languages);

/** Route shifts. */
export const Shifts = {
  MORNING: 'morning',
  NOON: 'noon',
  EVENING: 'evening',
} as const;
export type Shift = (typeof Shifts)[keyof typeof Shifts];

/** Lead pipeline stages (super-admin sales funnel). */
export const LeadStatuses = {
  NEW: 'new',
  CONTACTED: 'contacted',
  DEMO: 'demo',
  QUOTED: 'quoted',
  WON: 'won',
  LOST: 'lost',
} as const;
export type LeadStatus = (typeof LeadStatuses)[keyof typeof LeadStatuses];

/** Enquiry type from the public marketing form. */
export const EnquiryTypes = {
  DEMO: 'demo',
  PRICING: 'pricing',
  BOTH: 'both',
} as const;
export type EnquiryType = (typeof EnquiryTypes)[keyof typeof EnquiryTypes];

/** Institution SaaS lifecycle status. */
export const InstitutionStatuses = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  EXPIRED: 'expired',
} as const;
export type InstitutionStatus = (typeof InstitutionStatuses)[keyof typeof InstitutionStatuses];

/** Delivery capture status per line. */
export const DeliveryStatuses = {
  PENDING: 'pending',
  DELIVERED: 'delivered',
  PARTIAL: 'partial',
  NOT_DELIVERED: 'not_delivered',
} as const;
export type DeliveryStatus = (typeof DeliveryStatuses)[keyof typeof DeliveryStatuses];

/** Route report lifecycle. */
export const RouteReportStatuses = {
  GENERATED: 'generated',
  PREPARED: 'prepared',
  IN_PROGRESS: 'in_progress',
  CLOSED: 'closed',
} as const;
export type RouteReportStatus = (typeof RouteReportStatuses)[keyof typeof RouteReportStatuses];

/** Change-request kinds. */
export const ModificationTypes = {
  TEMPORARY: 'temporary',
  PERMANENT: 'permanent',
} as const;
export type ModificationType = (typeof ModificationTypes)[keyof typeof ModificationTypes];

/** Invoice lifecycle. */
export const InvoiceStatuses = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  PARTLY_PAID: 'partly_paid',
  OVERDUE: 'overdue',
} as const;
export type InvoiceStatus = (typeof InvoiceStatuses)[keyof typeof InvoiceStatuses];

/** Payment methods. */
export const PaymentMethods = {
  ONLINE: 'online',
  CASH: 'cash',
  OTHER: 'other',
} as const;
export type PaymentMethod = (typeof PaymentMethods)[keyof typeof PaymentMethods];

/** Ledger entry kinds (drive running balance). */
export const LedgerEntryTypes = {
  OPENING_BALANCE: 'opening_balance',
  INVOICE: 'invoice',
  PAYMENT: 'payment',
  ADJUSTMENT: 'adjustment',
  CREDIT_NOTE: 'credit_note',
} as const;
export type LedgerEntryType = (typeof LedgerEntryTypes)[keyof typeof LedgerEntryTypes];

/** Non-delivery reason codes (seedable per institution). */
export const NonDeliveryReasons = {
  CUSTOMER_ABSENT: 'customer_absent',
  REFUSED: 'refused',
  STOCK_SHORT: 'stock_short',
  SPOILED: 'spoiled',
  PAUSED: 'paused',
  OTHER: 'other',
} as const;
export type NonDeliveryReason = (typeof NonDeliveryReasons)[keyof typeof NonDeliveryReasons];
