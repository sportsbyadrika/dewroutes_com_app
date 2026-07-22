import type { CaptchaProvider } from '@dewroute/shared';
import { config } from '../config.js';
import { logger } from '../logger.js';

/** MOCK: accepts any non-empty token (and the literal 'test-bypass'). */
class MockCaptchaProvider implements CaptchaProvider {
  readonly name = 'mock';
  async verify(token: string): Promise<boolean> {
    logger.debug({ token }, 'MockCaptcha.verify');
    return typeof token === 'string' && token.length > 0;
  }
}

/** Cloudflare Turnstile server-side verification. */
class TurnstileProvider implements CaptchaProvider {
  readonly name = 'turnstile';
  constructor(private secret: string) {}
  async verify(token: string, remoteIp?: string): Promise<boolean> {
    const body = new URLSearchParams({ secret: this.secret, response: token });
    if (remoteIp) body.append('remoteip', remoteIp);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = (await res.json()) as { success: boolean };
    return Boolean(data.success);
  }
}

export const captchaProvider: CaptchaProvider =
  config.CAPTCHA_PROVIDER === 'turnstile' && config.TURNSTILE_SECRET
    ? new TurnstileProvider(config.TURNSTILE_SECRET)
    : new MockCaptchaProvider();
