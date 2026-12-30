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
 * Production Resend email service (server-only, zero extra dependencies).
 * Uses Resend's official HTTPS API with RESEND_API_KEY and EMAIL_FROM.
 */
export class ResendEmailService implements EmailService {
  async send(
    message: Omit<DemoEmailMessage, "id" | "sentAt">
  ): Promise<DemoEmailMessage> {
    if (typeof window !== "undefined") {
      throw new Error("ResendEmailService must only run on the server.");
    }
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) {
      throw new Error("Missing RESEND_API_KEY or EMAIL_FROM in server environment.");
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        reply_to: process.env.EMAIL_REPLY_TO || "tech.veyra.org@gmail.com",
        subject: message.subject,
        text: message.body,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Resend API error (${res.status}): ${errText}`);
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return {
      ...message,
      id: data.id || generateUuid(),
      sentAt: new Date().toISOString(),
    };
  }
}

/** Backwards-compatible alias kept for existing references. */
export const ResendEmailServiceStub = ResendEmailService;
