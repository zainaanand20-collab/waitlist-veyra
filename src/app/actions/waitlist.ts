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
  return getProdRepo().joinWaitlist(input);
}

export async function getPendingChallengeAction(
  email: string
): Promise<OtpChallengeRecord | null> {
  return getProdRepo().getPendingChallenge(email);
}

export async function resendOtpAction(email: string): Promise<ResendOtpResult> {
  return getProdRepo().resendOtp(email);
}

export async function verifyOtpAction(
  email: string,
  code: string
): Promise<VerifyResult> {
  const res = await getProdRepo().verifyOtp(email, code);
  if (res.ok) {
    await setMemberSessionCookie(res.bundle.member.id);
  }
  return res;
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
