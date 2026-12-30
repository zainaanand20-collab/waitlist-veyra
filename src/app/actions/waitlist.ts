"use server";

import type {
  ConsentRecord,
  JoinInput,
  MemberBundle,
  MemberPatch,
  MemberRecord,
  OtpChallengeRecord,
  PublicVerifyView,
} from "@/lib/domain/types";
import { ResendEmailService } from "@/lib/email/adapter";
import type {
  JoinResult,
  ResendOtpResult,
  VerifyResult,
} from "@/lib/repo/interface";
import { createSupabaseRepository } from "@/lib/repo/supabase-repo";
import {
  clearMemberSessionCookie,
  getMemberSessionId,
  setMemberSessionCookie,
} from "@/lib/security/session";

function getProdRepo() {
  const mailer = new ResendEmailService();
  return createSupabaseRepository({
    onSendEmail: async (msg) => {
      if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
        await mailer.send(msg);
      } else {
        throw new Error("Live email service (RESEND_API_KEY / EMAIL_FROM) is not configured.");
      }
    },
  });
}

export async function joinWaitlistAction(input: JoinInput): Promise<JoinResult> {
  try {
    return await getProdRepo().joinWaitlist(input);
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Unknown error";
    console.error("[joinWaitlistAction]", detail);
    if (/Resend API error/i.test(detail)) {
      return {
        ok: false,
        code: "offline",
        message:
          "Your details were saved, but the verification email could not be sent yet (email domain is still pending verification). Once verified, request a new code.",
      };
    }
    return {
      ok: false,
      code: "offline",
      message: "We could not complete your registration right now. Please try again shortly.",
    };
  }
}

export async function getPendingChallengeAction(
  email: string
): Promise<OtpChallengeRecord | null> {
  try {
    return await getProdRepo().getPendingChallenge(email);
  } catch (err) {
    console.error("[getPendingChallengeAction]", err);
    return null;
  }
}

export async function resendOtpAction(email: string): Promise<ResendOtpResult> {
  try {
    return await getProdRepo().resendOtp(email);
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Unknown error";
    console.error("[resendOtpAction]", detail);
    return {
      ok: false,
      code: "rate_limited",
      message: /Resend API error/i.test(detail)
        ? "Could not send email yet — sender domain verification is still pending."
        : "Could not resend verification code right now. Please try again shortly.",
    };
  }
}

export async function verifyOtpAction(
  email: string,
  code: string
): Promise<VerifyResult> {
  try {
    const res = await getProdRepo().verifyOtp(email, code);
    if (res.ok) {
      await setMemberSessionCookie(res.bundle.member.id);
    }
    return res;
  } catch (err) {
    console.error("[verifyOtpAction]", err);
    return {
      ok: false,
      code: "invalid_code",
      message: "Verification could not be completed right now. Please try again.",
    };
  }
}

export async function getActiveMemberBundleAction(): Promise<MemberBundle | null> {
  const memberId = await getMemberSessionId();
  if (!memberId) return null;
  return getProdRepo().getMemberBundle(memberId);
}

export async function getPublicVerifyAction(
  token: string
): Promise<PublicVerifyView> {
  return getProdRepo().getPublicVerify(token);
}

export async function updateProfileAction(
  patch: MemberPatch
): Promise<MemberRecord> {
  const memberId = await getMemberSessionId();
  if (!memberId) throw new Error("Sign in required to update profile details.");
  return getProdRepo().updateMemberProfile(memberId, patch);
}

export async function setMarketingConsentAction(
  granted: boolean
): Promise<ConsentRecord[]> {
  const memberId = await getMemberSessionId();
  if (!memberId) throw new Error("Sign in required to update consent preferences.");
  return getProdRepo().setMarketingConsent(memberId, granted);
}

export async function deleteMemberDataAction(): Promise<{ deletedAt: string }> {
  const memberId = await getMemberSessionId();
  if (!memberId) throw new Error("Sign in required to delete member data.");
  const out = await getProdRepo().deleteMemberData(memberId);
  await clearMemberSessionCookie();
  return out;
}
