import crypto from "node:crypto";
import { CARD_SPEC, VEYRA_COPY } from "@/design/tokens";
import { exportMembersToCsv } from "@/lib/domain/privacy";
import { joinInputSchema, memberPatchSchema, otpSchema } from "@/lib/domain/schemas";
import {
  cardVariantForRole,
  type AdminLogRecord,
  type AdminMemberRow,
  type AdminQuery,
  type AppEventRecord,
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
import { generateOpaqueQrToken, generateSixDigitOtp } from "@/lib/security/tokens";
import {
  createSupabaseAdminClient,
  createSupabaseAnonClient,
} from "@/lib/supabase/server";
import type {
  JoinResult,
  ResendOtpResult,
  VerifyResult,
  VeyraRepository,
} from "./interface";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 20 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(memberId: string, code: string): string {
  const pepper = process.env.OTP_PEPPER;
  if (!pepper) {
    throw new Error("Missing OTP_PEPPER in server environment.");
  }
  return crypto
    .createHmac("sha256", pepper)
    .update(`${memberId}:${code}`)
    .digest("hex");
}

function constantTimeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface DbMemberRow {
  id: string;
  member_no: string | null;
  name: string;
  email: string;
  phone: string | null;
  role: MemberRecord["role"];
  city: string;
  country: string;
  city_visible_on_card: boolean;
  skills_tags: string[];
  skills_note: string;
  experience_range: MemberRecord["experienceRange"];
  linkedin_url: string | null;
  age_group: MemberRecord["ageGroup"];
  parental_consent_status: MemberRecord["parentalConsentStatus"];
  status: MemberRecord["status"];
  created_at: string;
  verified_at: string | null;
  referred_by_code?: string | null;
}

interface DbCardRow {
  id: string;
  member_id: string;
  qr_token: string;
  variant: CardRecord["variant"];
  issued_at: string;
  revoked_at: string | null;
}

interface DbConsentRow {
  id: string;
  member_id: string;
  purpose: ConsentRecord["purpose"];
  notice_version: string;
  given_at: string;
  withdrawn_at: string | null;
}

function mapMember(row: DbMemberRow): MemberRecord {
  return {
    id: row.id,
    memberNo: row.member_no,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    city: row.city,
    country: row.country,
    cityVisibleOnCard: row.city_visible_on_card,
    skillsTags: row.skills_tags,
    skillsNote: row.skills_note,
    experienceRange: row.experience_range,
    linkedinUrl: row.linkedin_url,
    ageGroup: row.age_group,
    parentalConsentStatus: row.parental_consent_status,
    status: row.status,
    createdAt: row.created_at,
    verifiedAt: row.verified_at,
    referredByCode: row.referred_by_code ?? null,
    isDemoSynthetic: false,
  };
}

function mapCard(row: DbCardRow): CardRecord {
  return {
    id: row.id,
    memberId: row.member_id,
    qrToken: row.qr_token,
    variant: row.variant,
    issuedAt: row.issued_at,
    revokedAt: row.revoked_at,
  };
}

function mapConsent(row: DbConsentRow): ConsentRecord {
  return {
    id: row.id,
    memberId: row.member_id,
    purpose: row.purpose,
    noticeVersion: row.notice_version,
    givenAt: row.given_at,
    withdrawnAt: row.withdrawn_at,
  };
}

export interface SupabaseRepoOptions {
  /** Optional server-side callback to dispatch real OTP / welcome emails via Resend */
  onSendEmail?: (msg: Omit<DemoEmailMessage, "id" | "sentAt">) => Promise<void>;
}

/**
 * Production server-only Supabase implementation of VeyraRepository.
 * MUST only be called from Next.js Server Actions / Route Handlers.
 * Never returns plaintext OTP codes (`demoCode` is always "") to clients.
 */
export function createSupabaseRepository(options: SupabaseRepoOptions = {}): VeyraRepository {
  const emitEmail = async (msg: Omit<DemoEmailMessage, "id" | "sentAt">) => {
    if (options.onSendEmail) {
      await options.onSendEmail(msg);
    }
  };

  return {
    async joinWaitlist(rawInput: JoinInput): Promise<JoinResult> {
      const parsed = joinInputSchema.safeParse(rawInput);
      if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          fieldErrors[String(issue.path[0] ?? "form")] = issue.message;
        }
        return {
          ok: false,
          code: "validation_error",
          message: "Please review the highlighted fields before continuing.",
          fieldErrors,
        };
      }

      const data = parsed.data;
      const email = data.email.trim().toLowerCase();
      const db = createSupabaseAdminClient();

      // Check existing non-deleted member
      const { data: existing } = await db
        .from("members")
        .select("id, status")
        .ilike("email", email)
        .neq("status", "deleted")
        .maybeSingle();

      if (existing) {
        if (existing.status === "pending") {
          // Pending unverified account — allow re-sending a fresh OTP instead of locking them out!
          const nowIso = new Date().toISOString();
          await db
            .from("otp_challenges")
            .update({ consumed_at: nowIso })
            .eq("member_id", existing.id)
            .is("consumed_at", null);

          const code = generateSixDigitOtp();
          const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();
          await db.from("otp_challenges").insert({
            member_id: existing.id,
            code_hash: hashOtp(existing.id, code),
            expires_at: expiresAt,
            attempts: 0,
          });

          await emitEmail({
            to: email,
            kind: "code",
            subject: "Your VEYRA code",
            body: `Your 6-digit VEYRA verification code is ${code}. It expires in 10 minutes.`,
            code,
          });

          const { data: fullRow } = await db
            .from("members")
            .select("*")
            .eq("id", existing.id)
            .single();

          return {
            ok: true,
            member: mapMember(fullRow as DbMemberRow),
            challenge: { email, expiresAt, lastSentAt: nowIso },
            demoCode: "",
          };
        }
        return {
          ok: false,
          code: "duplicate_email",
          message: "This email is already on the VEYRA waitlist.",
        };
      }

      const isUnder18 = data.ageGroup === "under_18";
      const { data: inserted, error: insertErr } = await db
        .from("members")
        .insert({
          name: data.name.trim(),
          email,
          role: data.role,
          city: data.city.trim(),
          country: data.country.trim(),
          city_visible_on_card: isUnder18 ? false : data.cityVisibleOnCard,
          skills_tags: data.skillsTags,
          skills_note: data.skillsNote.trim(),
          experience_range: data.role === "professional" ? data.experienceRange ?? null : null,
          phone: isUnder18 ? null : data.phone?.trim() || null,
          linkedin_url: isUnder18 ? null : data.linkedinUrl?.trim() || null,
          age_group: data.ageGroup,
          parental_consent_status: isUnder18 ? "pending_2027" : "not_required",
          referred_by_code: data.referralCode?.trim() || null,
          status: "pending",
        })
        .select("*")
        .single();

      if (insertErr || !inserted) {
        if (insertErr?.code === "23505") {
          return {
            ok: false,
            code: "duplicate_email",
            message: "This email is already on the VEYRA waitlist.",
          };
        }
        throw new Error(insertErr?.message || "Failed to create waitlist record.");
      }

      const member = mapMember(inserted as DbMemberRow);
      const nowIso = new Date().toISOString();
      const consentRows: Array<{
        member_id: string;
        purpose: ConsentRecord["purpose"];
        notice_version: string;
        given_at: string;
      }> = [
        {
          member_id: member.id,
          purpose: "privacy_notice",
          notice_version: CARD_SPEC.noticeVersion,
          given_at: nowIso,
        },
      ];
      if (data.marketingConsent && !isUnder18) {
        consentRows.push({
          member_id: member.id,
          purpose: "marketing_updates",
          notice_version: CARD_SPEC.noticeVersion,
          given_at: nowIso,
        });
      }
      await db.from("consents").insert(consentRows);

      const code = generateSixDigitOtp();
      const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();
      await db.from("otp_challenges").insert({
        member_id: member.id,
        code_hash: hashOtp(member.id, code),
        expires_at: expiresAt,
        attempts: 0,
      });

      await emitEmail({
        to: email,
        kind: "code",
        subject: "Your VEYRA code",
        body: `Your 6-digit VEYRA verification code is ${code}. It expires in 10 minutes.`,
        code,
      });

      return {
        ok: true,
        member,
        challenge: { email, expiresAt, lastSentAt: nowIso },
        demoCode: "",
      };
    },

    async getPendingChallenge(email: string): Promise<OtpChallengeRecord | null> {
      const db = createSupabaseAdminClient();
      const { data: member } = await db
        .from("members")
        .select("id, email")
        .ilike("email", email.trim().toLowerCase())
        .neq("status", "deleted")
        .maybeSingle();
      if (!member) return null;

      const { data: chal } = await db
        .from("otp_challenges")
        .select("*")
        .eq("member_id", member.id)
        .is("consumed_at", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!chal) return null;

      return {
        memberId: member.id,
        email: member.email,
        code: "", // Never exposed from server
        expiresAt: chal.expires_at,
        attempts: chal.attempts,
        lastSentAt: chal.created_at,
        consumedAt: chal.consumed_at,
      };
    },

    async resendOtp(email: string): Promise<ResendOtpResult> {
      const db = createSupabaseAdminClient();
      const normalized = email.trim().toLowerCase();
      const { data: member } = await db
        .from("members")
        .select("id, email")
        .ilike("email", normalized)
        .neq("status", "deleted")
        .maybeSingle();

      if (!member) {
        return { ok: false, code: "not_found", message: "No pending waitlist record found for that email." };
      }

      const { data: latest } = await db
        .from("otp_challenges")
        .select("created_at")
        .eq("member_id", member.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest) {
        const elapsed = Date.now() - new Date(latest.created_at).getTime();
        if (elapsed < RESEND_COOLDOWN_MS) {
          const retryAfterSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
          return {
            ok: false,
            code: "cooldown",
            retryAfterSec,
            message: `Please wait ${retryAfterSec}s before requesting another code.`,
          };
        }
      }

      const nowIso = new Date().toISOString();
      await db
        .from("otp_challenges")
        .update({ consumed_at: nowIso })
        .eq("member_id", member.id)
        .is("consumed_at", null);

      const code = generateSixDigitOtp();
      const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();
      await db.from("otp_challenges").insert({
        member_id: member.id,
        code_hash: hashOtp(member.id, code),
        expires_at: expiresAt,
        attempts: 0,
      });

      await emitEmail({
        to: member.email,
        kind: "code",
        subject: "Your VEYRA code",
        body: `Your new 6-digit VEYRA verification code is ${code}. It expires in 10 minutes.`,
        code,
      });

      return { ok: true, expiresAt, lastSentAt: nowIso, demoCode: "" };
    },

    async expireOtpForDemo(): Promise<void> {
      throw new Error("expireOtpForDemo is disabled in production Supabase mode.");
    },

    async verifyOtp(email: string, rawCode: string): Promise<VerifyResult> {
      const codeParsed = otpSchema.safeParse(rawCode.trim());
      if (!codeParsed.success) {
        return { ok: false, code: "invalid_code", message: "Enter a valid 6-digit code." };
      }

      const db = createSupabaseAdminClient();
      const normalized = email.trim().toLowerCase();
      const { data: memberRow } = await db
        .from("members")
        .select("*")
        .ilike("email", normalized)
        .neq("status", "deleted")
        .maybeSingle();

      if (!memberRow) {
        return { ok: false, code: "not_found", message: "No waitlist record found for that email." };
      }

      const { data: chal } = await db
        .from("otp_challenges")
        .select("*")
        .eq("member_id", memberRow.id)
        .is("consumed_at", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!chal) {
        return { ok: false, code: "expired", message: "No active verification code. Request a new one." };
      }
      if (new Date(chal.expires_at).getTime() < Date.now()) {
        return { ok: false, code: "expired", message: "This verification code has expired. Request a new one." };
      }
      if (chal.attempts >= MAX_OTP_ATTEMPTS) {
        return { ok: false, code: "locked", message: "Too many incorrect attempts. Request a new code." };
      }

      const expectedHash = hashOtp(memberRow.id, codeParsed.data);
      if (!constantTimeHexEqual(chal.code_hash, expectedHash)) {
        const nextAttempts = chal.attempts + 1;
        await db.from("otp_challenges").update({ attempts: nextAttempts }).eq("id", chal.id);
        const remaining = Math.max(0, MAX_OTP_ATTEMPTS - nextAttempts);
        return {
          ok: false,
          code: remaining === 0 ? "locked" : "invalid_code",
          remainingAttempts: remaining,
          message:
            remaining === 0
              ? "Too many incorrect attempts. Request a new code."
              : `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        };
      }

      const nowIso = new Date().toISOString();
      await db.from("otp_challenges").update({ consumed_at: nowIso }).eq("id", chal.id);

      let memberNo: string | null = memberRow.member_no;
      if (!memberNo) {
        const { data: seqData, error: seqErr } = await db.rpc("next_member_no");
        if (seqErr || typeof seqData !== "string") {
          throw new Error(seqErr?.message || "Failed to allocate founding member number.");
        }
        memberNo = seqData;
      }

      const { data: updatedMember, error: updErr } = await db
        .from("members")
        .update({ member_no: memberNo, status: "active", verified_at: nowIso })
        .eq("id", memberRow.id)
        .select("*")
        .single();
      if (updErr || !updatedMember) throw new Error(updErr?.message || "Failed to activate member.");

      let { data: cardRow } = await db
        .from("cards")
        .select("*")
        .eq("member_id", memberRow.id)
        .maybeSingle();

      if (!cardRow) {
        const { data: newCard, error: cardErr } = await db
          .from("cards")
          .insert({
            member_id: memberRow.id,
            qr_token: generateOpaqueQrToken(),
            variant: cardVariantForRole(updatedMember.role),
            issued_at: nowIso,
          })
          .select("*")
          .single();
        if (cardErr || !newCard) throw new Error(cardErr?.message || "Failed to issue founding card.");
        cardRow = newCard;
      }

      const { data: consents } = await db
        .from("consents")
        .select("*")
        .eq("member_id", memberRow.id);

      const member = mapMember(updatedMember as DbMemberRow);
      const card = mapCard(cardRow as DbCardRow);

      await emitEmail({
        to: member.email,
        kind: "welcome",
        subject: `Welcome to VEYRA — ${member.memberNo}`,
        body: `Your founding member card (${member.memberNo}) is ready.`,
      });

      return {
        ok: true,
        bundle: {
          member,
          card,
          consents: (consents ?? []).map((c) => mapConsent(c as DbConsentRow)),
        },
      };
    },

    async requestSignInLink(): Promise<{ ok: boolean; message: string }> {
      throw new Error("Use Supabase Auth signInWithOtp server action in production mode.");
    },

    async getActiveSessionMemberId(): Promise<string | null> {
      return null; // Managed via HttpOnly Supabase Auth session cookies in Route Handlers
    },

    async setActiveSessionMemberId(): Promise<void> {
      throw new Error("Managed via Supabase Auth cookies in production mode.");
    },

    async getMemberBundle(memberId: string): Promise<MemberBundle | null> {
      const db = createSupabaseAdminClient();
      const { data: memberRow } = await db
        .from("members")
        .select("*")
        .eq("id", memberId)
        .neq("status", "deleted")
        .maybeSingle();
      if (!memberRow) return null;

      const { data: cardRow } = await db.from("cards").select("*").eq("member_id", memberId).maybeSingle();
      if (!cardRow) return null;

      const { data: consents } = await db.from("consents").select("*").eq("member_id", memberId);
      return {
        member: mapMember(memberRow as DbMemberRow),
        card: mapCard(cardRow as DbCardRow),
        consents: (consents ?? []).map((c) => mapConsent(c as DbConsentRow)),
      };
    },

    async getMemberBundleByToken(qrToken: string): Promise<MemberBundle | null> {
      const db = createSupabaseAdminClient();
      const { data: cardRow } = await db.from("cards").select("*").eq("qr_token", qrToken).maybeSingle();
      if (!cardRow) return null;
      return this.getMemberBundle(cardRow.member_id);
    },

    async getPublicVerify(qrToken: string): Promise<PublicVerifyView> {
      const db = createSupabaseAnonClient();
      const { data, error } = await db.rpc("verify_card_by_token", { p_token: qrToken });
      const row = Array.isArray(data) ? data[0] : data;
      if (error || !row || row.status === "invalid") {
        return { state: "invalid", disclaimer: VEYRA_COPY.verifyDisclaimer };
      }
      return {
        state: row.status === "revoked" ? "revoked" : "valid",
        displayName: row.display_name,
        role: row.role,
        memberNo: row.member_no,
        status: row.status === "revoked" ? "revoked" : "active",
        disclaimer: row.disclaimer || VEYRA_COPY.verifyDisclaimer,
        isUnder18Redacted: Boolean(row.is_under_18_redacted),
        isDemoSynthetic: false,
      };
    },

    async updateMemberProfile(memberId: string, patch: MemberPatch): Promise<MemberRecord> {
      const parsed = memberPatchSchema.parse(patch);
      const db = createSupabaseAdminClient();
      const { data: existing } = await db
        .from("members")
        .select("age_group")
        .eq("id", memberId)
        .single();

      const isUnder18 = existing?.age_group === "under_18";
      const update: Record<string, unknown> = {};
      if (parsed.name !== undefined) update.name = parsed.name.trim();
      if (parsed.city !== undefined) update.city = parsed.city.trim();
      if (parsed.country !== undefined) update.country = parsed.country.trim();
      if (parsed.skillsNote !== undefined) update.skills_note = parsed.skillsNote.trim();
      if (!isUnder18) {
        if (parsed.cityVisibleOnCard !== undefined) update.city_visible_on_card = parsed.cityVisibleOnCard;
        if (parsed.phone !== undefined) update.phone = parsed.phone?.trim() || null;
        if (parsed.linkedinUrl !== undefined) update.linkedin_url = parsed.linkedinUrl?.trim() || null;
      }

      const { data: updated, error } = await db
        .from("members")
        .update(update)
        .eq("id", memberId)
        .select("*")
        .single();
      if (error || !updated) throw new Error(error?.message || "Failed to update member profile.");
      return mapMember(updated as DbMemberRow);
    },

    async setMarketingConsent(memberId: string, granted: boolean): Promise<ConsentRecord[]> {
      const db = createSupabaseAdminClient();
      const nowIso = new Date().toISOString();
      if (granted) {
        const { data: existing } = await db
          .from("consents")
          .select("id")
          .eq("member_id", memberId)
          .eq("purpose", "marketing_updates")
          .is("withdrawn_at", null)
          .maybeSingle();
        if (!existing) {
          await db.from("consents").insert({
            member_id: memberId,
            purpose: "marketing_updates",
            notice_version: CARD_SPEC.noticeVersion,
            given_at: nowIso,
          });
        }
      } else {
        await db
          .from("consents")
          .update({ withdrawn_at: nowIso })
          .eq("member_id", memberId)
          .eq("purpose", "marketing_updates")
          .is("withdrawn_at", null);
      }

      const { data: rows } = await db.from("consents").select("*").eq("member_id", memberId);
      return (rows ?? []).map((r) => mapConsent(r as DbConsentRow));
    },

    async deleteMemberData(memberId: string): Promise<{ deletedAt: string }> {
      const db = createSupabaseAdminClient();
      const deletedAt = new Date().toISOString();
      await db.from("cards").update({ revoked_at: deletedAt }).eq("member_id", memberId);
      await db.from("otp_challenges").delete().eq("member_id", memberId);
      await db
        .from("members")
        .update({
          status: "deleted",
          name: "Deleted Member",
          email: `deleted-${memberId}@deleted.invalid`,
          phone: null,
          linkedin_url: null,
          city: "Removed",
          city_visible_on_card: false,
          skills_note: "Removed on user request.",
        })
        .eq("id", memberId);
      return { deletedAt };
    },

    async recordEvent(type: AppEventRecord["type"], memberId: string | null, source: string): Promise<void> {
      const db = createSupabaseAdminClient();
      await db.from("events").insert({ type, member_id: memberId, source });
    },

    async listAdminMembers(query?: AdminQuery): Promise<AdminMemberRow[]> {
      const db = createSupabaseAdminClient();
      let req = db.from("members").select("*").order("created_at", { ascending: false });
      if (query?.role && query.role !== "all") req = req.eq("role", query.role);
      if (query?.status && query.status !== "all") req = req.eq("status", query.status);
      if (query?.ageGroup && query.ageGroup !== "all") req = req.eq("age_group", query.ageGroup);

      const { data: members, error } = await req;
      if (error) throw new Error(error.message);

      const ids = (members ?? []).map((m) => m.id);
      if (ids.length === 0) return [];

      const [{ data: cards }, { data: consents }] = await Promise.all([
        db.from("cards").select("*").in("member_id", ids),
        db.from("consents").select("*").in("member_id", ids),
      ]);

      const search = query?.search?.trim().toLowerCase() ?? "";
      return (members ?? [])
        .map((m) => {
          const member = mapMember(m as DbMemberRow);
          const cardRow = (cards ?? []).find((c) => c.member_id === member.id);
          const mConsents = (consents ?? []).filter((c) => c.member_id === member.id);
          const priv = mConsents.find((c) => c.purpose === "privacy_notice");
          const mkt = mConsents.find((c) => c.purpose === "marketing_updates");
          return {
            member,
            card: cardRow ? mapCard(cardRow as DbCardRow) : null,
            privacyConsent: priv ? mapConsent(priv as DbConsentRow) : null,
            marketingConsent: mkt ? mapConsent(mkt as DbConsentRow) : null,
          };
        })
        .filter((row) =>
          !search
            ? true
            : [row.member.name, row.member.email, row.member.memberNo ?? "", row.member.city]
                .join(" ")
                .toLowerCase()
                .includes(search)
        );
    },

    async setCardRevoked(cardId: string, revoked: boolean, adminId: string): Promise<CardRecord> {
      const db = createSupabaseAdminClient();
      const nowIso = new Date().toISOString();
      const { data: card, error } = await db
        .from("cards")
        .update({ revoked_at: revoked ? nowIso : null })
        .eq("id", cardId)
        .select("*")
        .single();
      if (error || !card) throw new Error(error?.message || "Failed to update card revocation state.");

      await db
        .from("members")
        .update({ status: revoked ? "revoked" : "active" })
        .eq("id", card.member_id);

      await db.from("admin_log").insert({
        admin_id: adminId,
        action: revoked ? "revoke_card" : "reinstate_card",
        record_id: card.member_id,
        note: revoked ? "Card revoked via Admin Console" : "Card reinstated via Admin Console",
      });

      return mapCard(card as DbCardRow);
    },

    async listAdminLogs(): Promise<AdminLogRecord[]> {
      const db = createSupabaseAdminClient();
      const { data, error } = await db
        .from("admin_log")
        .select("*")
        .order("at", { ascending: false })
        .limit(100);
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => ({
        id: r.id,
        adminId: r.admin_id,
        action: r.action,
        recordId: r.record_id,
        note: r.note ?? "",
        at: r.at,
      }));
    },

    async listDemoEmails(): Promise<DemoEmailMessage[]> {
      return [];
    },

    async exportCsv(adminId: string): Promise<string> {
      const rows = await this.listAdminMembers();
      const db = createSupabaseAdminClient();
      await db.from("admin_log").insert({
        admin_id: adminId,
        action: "export_csv",
        record_id: null,
        note: `Exported ${rows.length} rows`,
      });
      return exportMembersToCsv(rows);
    },

    async resetDemoData(): Promise<void> {
      throw new Error("resetDemoData is permanently disabled in production Supabase mode.");
    },

    async getLatestSeedToken(): Promise<string | null> {
      return null;
    },
  };
}

/** Backwards-compatible alias kept for existing documentation references. */
export function createSupabaseRepositoryStub(): VeyraRepository {
  return createSupabaseRepository();
}
