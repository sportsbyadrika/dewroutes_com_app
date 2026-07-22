import type {
  DeliveryStatusExternal,
  MessagingProvider,
  MessagingResult,
  SendOtpInput,
  SendTemplateInput,
} from '@dewroute/shared';
import { config } from '../config.js';
import { logger } from '../logger.js';

/**
 * MOCK messaging provider. Logs deterministic fake sends so the whole
 * bill → link → OTP flow works with zero real credentials. The real Chatico
 * WhatsApp adapter is wired in Batch 9 behind this same interface.
 */
class MockMessagingProvider implements MessagingProvider {
  readonly name = 'mock';
  private counter = 0;

  async sendTemplate(input: SendTemplateInput): Promise<MessagingResult> {
    const providerMessageId = `mock-tmpl-${++this.counter}`;
    logger.info(
      { to: input.to, template: input.templateName, lang: input.language, vars: input.variables },
      'MockMessaging.sendTemplate',
    );
    return { providerMessageId, status: 'sent' };
  }

  async sendOtp(input: SendOtpInput): Promise<MessagingResult> {
    const providerMessageId = `mock-otp-${++this.counter}`;
    // In mock mode we log the OTP so developers can complete the flow.
    logger.info({ to: input.to, otp: input.otp, channel: input.channel }, 'MockMessaging.sendOtp');
    return { providerMessageId, status: 'sent' };
  }

  async getStatus(): Promise<DeliveryStatusExternal> {
    return 'delivered';
  }
}

// Chatico adapter is added in Batch 9; until then everything uses the mock.
export const messagingProvider: MessagingProvider = new MockMessagingProvider();

export const messagingProviderName =
  config.MESSAGING_PROVIDER === 'chatico' ? 'chatico(pending-batch-9)' : 'mock';
