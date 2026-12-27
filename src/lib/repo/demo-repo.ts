import { CARD_SPEC } from "@/design/tokens";
import {
  buildPublicVerifyView,
  exportMembersToCsv,
} from "@/lib/domain/privacy";
import { joinInputSchema, memberPatchSchema, otpSchema } from "@/lib/domain/schemas";
import {
  cardVariantForRole,
  type AdminLogRecord,
  type AdminMemberRow,
  type AdminQuery,
  type CardRecord,
  type ConsentRecord,
  type DemoEmailMessage,
  type JoinInput,
  type MemberBundle,
  type MemberPatch,
  type MemberRecord,
  type OtpChallengeRecord,
  type PublicVerifyView,
} from "@/lib/domain/types";
import { MockEmailService } from "@/lib/email/adapter";
import {
  buildCodeEmail,
  buildDeletedEmail,
  buildSignInLinkEmail,
  buildWelcomeEmail,
} from "@/lib/email/templates";
import {
  formatMemberNumber,
  generateOpaqueQrToken,
  generateSixDigitOtp,
  generateUuid,
} from "@/lib/security/tokens";
import type {
  JoinResult,
  ResendOtpResult,
  VerifyResult,
  VeyraRepository,
} from "./interface";
import { createSeedState, type DemoDatabaseState } from "./seed-data";

const STORAGE_KEY = "veyra_demo_db_v1";
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 20 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function getOrigin(): string {
  if (typeof window !== "undefined") return window.location.origin;
  return "https://veyra.example";
}

export class DemoStorageRepository implements VeyraRepository {
  private memoryState: DemoDatabaseState | null = null;
  private simulateOffline = false;

  setSimulateOffline(offline: boolean) {
    this.simulateOffline = offline;
  }

  private load(): DemoDatabaseState {
    if (canUseStorage()) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as DemoDatabaseState;
          if (parsed && parsed.version === 1 && Array.isArray(parsed.members)) {
            this.memoryState = parsed;
            return parsed;
          }
        } catch {
          // Reset corrupted storage cleanly
        }
      }
      const seed = createSeedState();
      this.save(seed);
      return seed;
    }
    if (!this.memoryState) {
      this.memoryState = createSeedState();
    }
    return this.memoryState;
  }

  private save(state: DemoDatabaseState) {
    this.memoryState = state;
    if (canUseStorage()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent("veyra:demo-store-updated"));
    }
  }

  private mailer(state: DemoDatabaseState) {
    return new MockEmailService((msg) => {
      state.emails.unshift(msg);
      if (state.emails.length > 40) state.emails.length = 40;
    });
  }

  async joinWaitlist(rawInput: JoinInput): Promise<JoinResult> {
    if (
      this.simulateOffline ||
      (typeof navigator !== "undefined" && navigator.onLine === false)
    ) {
      return {
        ok: false,
        code: "offline",
        message: "You appear to be offline. Reconnect and try submitting again — your draft is saved.",
      };
    }

    const parsed = joinInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return {
        ok: false,
        code: "validation_error",
        message: parsed.error.issues[0]?.message ?? "Please review the highlighted fields.",
        fieldErrors,
      };
    }

    const data = parsed.data;
    const state = this.load();
    const existing = state.members.find(
      (m) => m.email.toLowerCase() === data.email.toLowerCase() && m.status !== "deleted"
    );

    if (existing) {
      if (existing.status === "pending") {
        // Re-send code cleanly for unfinished registration
        const now = new Date();
        const code = generateSixDigitOtp();
        const expiresAt = new Date(now.getTime() + OTP_TTL_MS).toISOString();
        state.otpChallenges = state.otpChallenges.filter(
          (c) => c.memberId !== existing.id
        );
        const challenge: OtpChallengeRecord = {
          memberId: existing.id,
          email: existing.email,
          code,
          expiresAt,
          attempts: 0,
          lastSentAt: now.toISOString(),
          consumedAt: null,
        };
        state.otpChallenges.push(challenge);
        state.pendingEmail = existing.email;
        const emailCopy = buildCodeEmail(code);
        await this.mailer(state).send({
          to: existing.email,
          kind: "code",
          subject: emailCopy.subject,
          body: emailCopy.body,
          code,
        });
        this.save(state);
        return {
          ok: true,
          member: existing,
          challenge: {
            email: challenge.email,
            expiresAt: challenge.expiresAt,
            lastSentAt: challenge.lastSentAt,
          },
          demoCode: code,
        };
      }
      return {
        ok: false,
        code: "duplicate_email",
        message:
          "That email already has a founding waitlist card. Use “Access my card” to receive a private demo link.",
      };
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const memberId = generateUuid();
    const member: MemberRecord = {
      id: memberId,
      memberNo: null,
      name: data.name,
      email: data.email,
      phone: data.ageGroup === "under_18" ? null : data.phone || null,
      role: data.role,
      city: data.city,
      country: data.country,
      cityVisibleOnCard: data.ageGroup === "under_18" ? false : data.cityVisibleOnCard,
      skillsTags: data.skillsTags,
      skillsNote: data.skillsNote,
      experienceRange: data.role === "professional" ? data.experienceRange ?? null : null,
      linkedinUrl: data.ageGroup === "under_18" ? null : data.linkedinUrl || null,
      ageGroup: data.ageGroup,
      parentalConsentStatus:
        data.ageGroup === "under_18" ? "pending_2027" : "not_required",
      status: "pending",
      createdAt: nowIso,
      verifiedAt: null,
      referredByCode: data.referralCode || null,
      isDemoSynthetic: true,
    };

    const consents: ConsentRecord[] = [
      {
        id: generateUuid(),
        memberId,
        purpose: "privacy_notice",
        noticeVersion: CARD_SPEC.noticeVersion,
        givenAt: nowIso,
        withdrawnAt: null,
      },
    ];
    if (data.marketingConsent && data.ageGroup !== "under_18") {
      consents.push({
        id: generateUuid(),
        memberId,
        purpose: "marketing_updates",
        noticeVersion: CARD_SPEC.noticeVersion,
        givenAt: nowIso,
        withdrawnAt: null,
      });
    }

    const code = generateSixDigitOtp();
    const challenge: OtpChallengeRecord = {
      memberId,
      email: data.email,
      code,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS).toISOString(),
      attempts: 0,
      lastSentAt: nowIso,
      consumedAt: null,
    };

    state.members.push(member);
    state.consents.push(...consents);
    state.otpChallenges.push(challenge);
    state.pendingEmail = data.email;

    const emailCopy = buildCodeEmail(code);
    await this.mailer(state).send({
      to: data.email,
      kind: "code",
      subject: emailCopy.subject,
      body: emailCopy.body,
      code,
    });

    this.save(state);
    return {
      ok: true,
      member,
      challenge: {
        email: challenge.email,
        expiresAt: challenge.expiresAt,
        lastSentAt: challenge.lastSentAt,
      },
      demoCode: code,
    };
  }

  async getPendingChallenge(email: string): Promise<OtpChallengeRecord | null> {
    const state = this.load();
    const target = (email || state.pendingEmail || "").trim().toLowerCase();
    if (!target) return null;
    const ch = state.otpChallenges
      .filter((c) => c.email.toLowerCase() === target && !c.consumedAt)
      .sort((a, b) => b.lastSentAt.localeCompare(a.lastSentAt))[0];
    return ch ?? null;
  }

  async resendOtp(email: string): Promise<ResendOtpResult> {
    const state = this.load();
    const target = email.trim().toLowerCase();
    const member = state.members.find(
      (m) => m.email.toLowerCase() === target && m.status === "pending"
    );
    if (!member) {
      return { ok: false, code: "not_found", message: "No pending registration found for this email." };
    }
    const existing = state.otpChallenges.find(
      (c) => c.memberId === member.id && !c.consumedAt
    );
    const now = Date.now();
    if (existing) {
      const elapsed = now - new Date(existing.lastSentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const retryAfterSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return {
          ok: false,
          code: "cooldown",
          retryAfterSec,
          message: `Please wait ${retryAfterSec}s before requesting a new code.`,
        };
      }
    }

    const code = generateSixDigitOtp();
    const nowIso = new Date(now).toISOString();
    const expiresAt = new Date(now + OTP_TTL_MS).toISOString();
    state.otpChallenges = state.otpChallenges.filter((c) => c.memberId !== member.id);
    state.otpChallenges.push({
      memberId: member.id,
      email: member.email,
      code,
      expiresAt,
      attempts: 0,
      lastSentAt: nowIso,
      consumedAt: null,
    });

    const emailCopy = buildCodeEmail(code);
    await this.mailer(state).send({
      to: member.email,
      kind: "code",
      subject: emailCopy.subject,
      body: emailCopy.body,
      code,
    });

    this.save(state);
    return { ok: true, expiresAt, lastSentAt: nowIso, demoCode: code };
  }

  async expireOtpForDemo(email: string): Promise<void> {
    const state = this.load();
    const target = email.trim().toLowerCase();
    for (const c of state.otpChallenges) {
      if (c.email.toLowerCase() === target && !c.consumedAt) {
        c.expiresAt = new Date(Date.now() - 1000).toISOString();
      }
    }
    this.save(state);
  }

  async verifyOtp(email: string, rawCode: string): Promise<VerifyResult> {
    const parsedCode = otpSchema.safeParse(rawCode);
    if (!parsedCode.success) {
      return {
        ok: false,
        code: "invalid_code",
        message: parsedCode.error.issues[0]?.message ?? "Enter a 6-digit code.",
      };
    }

    const state = this.load();
    const target = email.trim().toLowerCase();
    const ch = state.otpChallenges.find(
      (c) => c.email.toLowerCase() === target && !c.consumedAt
    );
    if (!ch) {
      return {
        ok: false,
        code: "not_found",
        message: "Verification session not found. Please start again or request a new code.",
      };
    }

    if (Date.now() > new Date(ch.expiresAt).getTime()) {
      return {
        ok: false,
        code: "expired",
        message: "This code has expired (10-minute limit). Request a fresh code below.",
      };
    }

    if (ch.attempts >= MAX_OTP_ATTEMPTS) {
      return {
        ok: false,
        code: "locked",
        remainingAttempts: 0,
        message: "Too many incorrect attempts. Please request a new verification code.",
      };
    }

    if (ch.code !== parsedCode.data) {
      ch.attempts += 1;
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - ch.attempts);
      this.save(state);
      return {
        ok: false,
        code: remaining === 0 ? "locked" : "invalid_code",
        remainingAttempts: remaining,
        message:
          remaining === 0
            ? "Too many incorrect attempts. Please request a new verification code."
            : `That code doesn’t match. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      };
    }

    const member = state.members.find((m) => m.id === ch.memberId);
    if (!member) {
      return { ok: false, code: "not_found", message: "Member record not found." };
    }

    const nowIso = new Date().toISOString();
    ch.consumedAt = nowIso;
    member.status = "active";
    member.verifiedAt = nowIso;
    member.memberNo = member.memberNo ?? formatMemberNumber(state.nextMemberSeq++);

    const card: CardRecord = {
      id: generateUuid(),
      memberId: member.id,
      qrToken: generateOpaqueQrToken(),
      variant: cardVariantForRole(member.role),
      issuedAt: nowIso,
      revokedAt: null,
    };

    state.cards = state.cards.filter((c) => c.memberId !== member.id);
    state.cards.push(card);
    state.activeSessionMemberId = member.id;
    state.pendingEmail = null;

    const privateLink = `${getOrigin()}/my-card?token=${encodeURIComponent(card.qrToken)}`;
    const welcome = buildWelcomeEmail(member.name, privateLink);
    await this.mailer(state).send({
      to: member.email,
      kind: "welcome",
      subject: welcome.subject,
      body: welcome.body,
      actionUrl: privateLink,
    });

    this.save(state);
    const consents = state.consents.filter((c) => c.memberId === member.id);
    return { ok: true, bundle: { member, card, consents } };
  }

  async requestSignInLink(email: string) {
    const state = this.load();
    const target = email.trim().toLowerCase();
    const member = state.members.find(
      (m) => m.email.toLowerCase() === target && (m.status === "active" || m.status === "revoked")
    );
    if (!member) {
      // Friendly demo copy without leaking live production accounts
      return {
        ok: true,
        message: "If a founding card exists for that email, a private demo link has been placed in the Demo Inbox.",
      };
    }
    const card = state.cards.find((c) => c.memberId === member.id);
    if (!card) {
      return { ok: false, message: "No issued card was found for that account." };
    }
    const link = `/my-card?token=${encodeURIComponent(card.qrToken)}`;
    const copy = buildSignInLinkEmail(`${getOrigin()}${link}`);
    await this.mailer(state).send({
      to: member.email,
      kind: "signin_link",
      subject: copy.subject,
      body: copy.body,
      actionUrl: link,
    });
    this.save(state);
    return {
      ok: true,
      previewLink: link,
      message: "A private demo sign-in link has been sent to the Demo Inbox.",
    };
  }

  async getActiveSessionMemberId(): Promise<string | null> {
    return this.load().activeSessionMemberId;
  }

  async setActiveSessionMemberId(memberId: string | null): Promise<void> {
    const state = this.load();
    state.activeSessionMemberId = memberId;
    this.save(state);
  }

  async getMemberBundle(memberId: string): Promise<MemberBundle | null> {
    const state = this.load();
    const member = state.members.find((m) => m.id === memberId && m.status !== "deleted");
    if (!member) return null;
    const card = state.cards.find((c) => c.memberId === member.id);
    if (!card) return null;
    const consents = state.consents.filter((c) => c.memberId === member.id);
    return { member, card, consents };
  }

  async getMemberBundleByToken(qrToken: string): Promise<MemberBundle | null> {
    const state = this.load();
    const card = state.cards.find((c) => c.qrToken === qrToken);
    if (!card) return null;
    return this.getMemberBundle(card.memberId);
  }

  async getPublicVerify(qrToken: string): Promise<PublicVerifyView> {
    if (!qrToken || qrToken.length < 12) {
      return buildPublicVerifyView(null, null);
    }
    const state = this.load();
    const card = state.cards.find((c) => c.qrToken === qrToken) ?? null;
    const member = card
      ? state.members.find((m) => m.id === card.memberId) ?? null
      : null;
    return buildPublicVerifyView(member, card);
  }

  async updateMemberProfile(memberId: string, patch: MemberPatch): Promise<MemberRecord> {
    const parsed = memberPatchSchema.parse(patch);
    const state = this.load();
    const member = state.members.find((m) => m.id === memberId && m.status !== "deleted");
    if (!member) throw new Error("Member not found.");

    if (parsed.name !== undefined) member.name = parsed.name;
    if (parsed.city !== undefined) member.city = parsed.city;
    if (parsed.country !== undefined) member.country = parsed.country;
    if (parsed.skillsNote !== undefined) member.skillsNote = parsed.skillsNote;
    if (member.ageGroup === "under_18") {
      member.phone = null;
      member.linkedinUrl = null;
      member.cityVisibleOnCard = false;
    } else {
      if (parsed.cityVisibleOnCard !== undefined) {
        member.cityVisibleOnCard = parsed.cityVisibleOnCard;
      }
      if (parsed.phone !== undefined) member.phone = parsed.phone || null;
      if (parsed.linkedinUrl !== undefined) member.linkedinUrl = parsed.linkedinUrl || null;
    }
    this.save(state);
    return { ...member };
  }

  async setMarketingConsent(memberId: string, granted: boolean): Promise<ConsentRecord[]> {
    const state = this.load();
    const member = state.members.find((m) => m.id === memberId && m.status !== "deleted");
    if (!member) throw new Error("Member not found.");
    const nowIso = new Date().toISOString();
    const existing = state.consents.find(
      (c) => c.memberId === memberId && c.purpose === "marketing_updates"
    );
    if (granted && member.ageGroup !== "under_18") {
      if (existing) {
        existing.givenAt = nowIso;
        existing.withdrawnAt = null;
      } else {
        state.consents.push({
          id: generateUuid(),
          memberId,
          purpose: "marketing_updates",
          noticeVersion: CARD_SPEC.noticeVersion,
          givenAt: nowIso,
          withdrawnAt: null,
        });
      }
    } else if (existing && !existing.withdrawnAt) {
      existing.withdrawnAt = nowIso;
    }
    this.save(state);
    return state.consents.filter((c) => c.memberId === memberId);
  }

  async deleteMemberData(memberId: string): Promise<{ deletedAt: string }> {
    const state = this.load();
    const member = state.members.find((m) => m.id === memberId);
    const deletedAt = new Date().toISOString();
    if (!member) return { deletedAt };

    const targetEmail = member.email;
    member.status = "deleted";
    member.name = "Deleted Member";
    member.email = `deleted-${member.id}@deleted.invalid`;
    member.phone = null;
    member.linkedinUrl = null;
    member.skillsNote = "";
    member.skillsTags = [];

    const card = state.cards.find((c) => c.memberId === memberId);
    if (card) {
      card.revokedAt = deletedAt;
    }
    for (const c of state.consents) {
      if (c.memberId === memberId && !c.withdrawnAt) {
        c.withdrawnAt = deletedAt;
      }
    }
    if (state.activeSessionMemberId === memberId) {
      state.activeSessionMemberId = null;
    }

    const delCopy = buildDeletedEmail();
    await this.mailer(state).send({
      to: targetEmail,
      kind: "deleted",
      subject: delCopy.subject,
      body: delCopy.body,
    });

    this.save(state);
    return { deletedAt };
  }

  async recordEvent(): Promise<void> {
    // Prototype explicitly avoids behavioural tracking & external analytics.
  }

  async listAdminMembers(query?: AdminQuery): Promise<AdminMemberRow[]> {
    const state = this.load();
    const q = query?.search?.trim().toLowerCase() ?? "";
    return state.members
      .filter((m) => m.status !== "deleted")
      .filter((m) => (!query?.role || query.role === "all" ? true : m.role === query.role))
      .filter((m) => (!query?.status || query.status === "all" ? true : m.status === query.status))
      .filter((m) =>
        !query?.ageGroup || query.ageGroup === "all" ? true : m.ageGroup === query.ageGroup
      )
      .filter((m) => {
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          (m.memberNo?.toLowerCase().includes(q) ?? false) ||
          m.city.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((member) => ({
        member,
        card: state.cards.find((c) => c.memberId === member.id) ?? null,
        privacyConsent:
          state.consents.find(
            (c) => c.memberId === member.id && c.purpose === "privacy_notice"
          ) ?? null,
        marketingConsent:
          state.consents.find(
            (c) => c.memberId === member.id && c.purpose === "marketing_updates"
          ) ?? null,
      }));
  }

  async setCardRevoked(cardId: string, revoked: boolean, adminId: string): Promise<CardRecord> {
    const state = this.load();
    const card = state.cards.find((c) => c.id === cardId);
    if (!card) throw new Error("Card not found.");
    const member = state.members.find((m) => m.id === card.memberId);
    if (!member) throw new Error("Member not found.");

    const nowIso = new Date().toISOString();
    card.revokedAt = revoked ? nowIso : null;
    member.status = revoked ? "revoked" : "active";

    state.adminLogs.unshift({
      id: generateUuid(),
      adminId,
      action: revoked ? "revoke_card" : "reinstate_card",
      recordId: card.id,
      note: `${revoked ? "Revoked" : "Reinstated"} ${member.memberNo ?? member.email}.`,
      at: nowIso,
    });
    this.save(state);
    return { ...card };
  }

  async listAdminLogs(): Promise<AdminLogRecord[]> {
    return [...this.load().adminLogs];
  }

  async listDemoEmails(): Promise<DemoEmailMessage[]> {
    return [...this.load().emails];
  }

  async exportCsv(adminId: string): Promise<string> {
    const rows = await this.listAdminMembers();
    const state = this.load();
    state.adminLogs.unshift({
      id: generateUuid(),
      adminId,
      action: "export_csv",
      recordId: null,
      note: `Exported ${rows.length} synthetic waitlist records to CSV.`,
      at: new Date().toISOString(),
    });
    this.save(state);
    return exportMembersToCsv(rows);
  }

  async resetDemoData(): Promise<void> {
    const seed = createSeedState();
    seed.adminLogs.unshift({
      id: generateUuid(),
      adminId: "demo-founder-admin",
      action: "reset_demo",
      recordId: null,
      note: "Demo dataset reset to clean synthetic seed state.",
      at: new Date().toISOString(),
    });
    this.save(seed);
  }

  async getLatestSeedToken(): Promise<string | null> {
    const state = this.load();
    return state.cards.find((c) => !c.revokedAt)?.qrToken ?? null;
  }
}

export const demoRepo = new DemoStorageRepository();
