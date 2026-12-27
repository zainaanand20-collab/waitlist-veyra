import type { DemoEmailMessage } from "@/lib/domain/types";
import { generateUuid } from "@/lib/security/tokens";

export interface EmailService {
  send(message: Omit<DemoEmailMessage, "id" | "sentAt">): Promise<DemoEmailMessage>;
}

/**
 * Founder prototype adapter — stores simulated emails in local inbox state
 * without contacting Resend or transmitting real email.
 */
export class MockEmailService implements EmailService {
  constructor(private onDeliver: (msg: DemoEmailMessage) => void) {}

  async send(
    message: Omit<DemoEmailMessage, "id" | "sentAt">
  ): Promise<DemoEmailMessage> {
    const delivered: DemoEmailMessage = {
      ...message,
      id: generateUuid(),
      sentAt: new Date().toISOString(),
    };
    this.onDeliver(delivered);
    return delivered;
  }
}

/**
 * Production swap-in stub (Resend API, server-only).
 * Never instantiated in browser demo mode.
 */
export class ResendEmailServiceStub implements EmailService {
  async send(): Promise<DemoEmailMessage> {
    throw new Error(
      "Live email sending via Resend is disabled in founder prototype mode. Configure RESEND_API_KEY server-side after launch approval."
    );
  }
}
