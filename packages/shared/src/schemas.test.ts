import { describe, expect, it } from 'vitest';
import { mobileSchema, passwordSchema, leadCreateSchema } from './schemas.js';

describe('mobileSchema', () => {
  it('accepts a bare 10-digit Indian mobile', () => {
    expect(mobileSchema.safeParse('9876543210').success).toBe(true);
  });
  it('accepts +91 prefix', () => {
    expect(mobileSchema.safeParse('+919876543210').success).toBe(true);
  });
  it('rejects numbers starting below 6', () => {
    expect(mobileSchema.safeParse('1234567890').success).toBe(false);
  });
  it('rejects short numbers', () => {
    expect(mobileSchema.safeParse('98765').success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('requires letters and numbers', () => {
    expect(passwordSchema.safeParse('abcdefgh').success).toBe(false);
    expect(passwordSchema.safeParse('abcd1234').success).toBe(true);
  });
});

describe('leadCreateSchema', () => {
  it('defaults enquiryType to both', () => {
    const parsed = leadCreateSchema.parse({
      name: 'A',
      businessName: 'B',
      mobile: '9876543210',
      industry: 'Dairy',
    });
    expect(parsed.enquiryType).toBe('both');
  });
});
