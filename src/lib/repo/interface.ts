import type {
  AdminLogRecord,
  AdminMemberRow,
  AdminQuery,
  AppEventRecord,
  CardRecord,
  ConsentRecord,
  DemoEmailMessage,
  JoinInput,
  MemberBundle,
  MemberPatch,
  MemberRecord,
  OtpChallengeRecord,
  PublicVerifyView,
} from "@/lib/domain/types";

export type JoinResult =
  | {
      ok: true;
      member: MemberRecord;
      challenge: Pick<OtpChallengeRecord, "email" | "expiresAt" | "lastSentAt">;
      demoCode: string;
    }
  | {
      ok: false;
      code: "duplicate_email" | "validation_error" | "rate_limited" | "offline";
      message: string;
      fieldErrors?: Record<string, string>;
    };

export type ResendOtpResult =
  | { ok: true; expiresAt: string; lastSentAt: string; demoCode: string }
  | { ok: false; code: "cooldown" | "not_found" | "rate_limited"; message: string; retryAfterSec?: number };

export type VerifyResult =
  | { ok: true; bundle: MemberBundle }
  | { ok: false; code: "invalid_code" | "expired" | "locked" | "not_found"; message: string; remainingAttempts?: number };

export interface VeyraRepository {
  joinWaitlist(input: JoinInput): Promise<JoinResult>;
  getPendingChallenge(email: string): Promise<OtpChallengeRecord | null>;
  resendOtp(email: string): Promise<ResendOtpResult>;
  expireOtpForDemo(email: string): Promise<void>;
  verifyOtp(email: string, code: string): Promise<VerifyResult>;
  requestSignInLink(email: string): Promise<{ ok: boolean; message: string; previewLink?: string }>;
  getActiveSessionMemberId(): Promise<string | null>;
  setActiveSessionMemberId(memberId: string | null): Promise<void>;
  getMemberBundle(memberId: string): Promise<MemberBundle | null>;
  getMemberBundleByToken(qrToken: string): Promise<MemberBundle | null>;
  getPublicVerify(qrToken: string): Promise<PublicVerifyView>;
  updateMemberProfile(memberId: string, patch: MemberPatch): Promise<MemberRecord>;
  setMarketingConsent(memberId: string, granted: boolean): Promise<ConsentRecord[]>;
  deleteMemberData(memberId: string): Promise<{ deletedAt: string }>;
  recordEvent(type: AppEventRecord["type"], memberId: string | null, source: string): Promise<void>;
  listAdminMembers(query?: AdminQuery): Promise<AdminMemberRow[]>;
  setCardRevoked(cardId: string, revoked: boolean, adminId: string): Promise<CardRecord>;
  listAdminLogs(): Promise<AdminLogRecord[]>;
  listDemoEmails(): Promise<DemoEmailMessage[]>;
  exportCsv(adminId: string): Promise<string>;
  resetDemoData(): Promise<void>;
  getLatestSeedToken(): Promise<string | null>;
}
