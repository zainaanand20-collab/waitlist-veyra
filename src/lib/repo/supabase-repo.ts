import type { VeyraRepository } from "./interface";

/**
 * Production adapter outline for Supabase Postgres + Auth + Storage + Resend.
 * Intentionally unimplemented/disconnected during the founder prototype.
 * See supabase/migrations/0001_veyra_init.sql for the complete RLS schema.
 */
export function createSupabaseRepositoryStub(): VeyraRepository {
  const err = () => {
    throw new Error(
      "Production Supabase repository is disabled in founder prototype mode. See ARCHITECTURE.md for live integration steps."
    );
  };
  return {
    joinWaitlist: async () => err(),
    getPendingChallenge: async () => err(),
    resendOtp: async () => err(),
    expireOtpForDemo: async () => err(),
    verifyOtp: async () => err(),
    requestSignInLink: async () => err(),
    getActiveSessionMemberId: async () => null,
    setActiveSessionMemberId: async () => err(),
    getMemberBundle: async () => err(),
    getMemberBundleByToken: async () => err(),
    getPublicVerify: async () => err(),
    updateMemberProfile: async () => err(),
    setMarketingConsent: async () => err(),
    deleteMemberData: async () => err(),
    recordEvent: async () => undefined,
    listAdminMembers: async () => err(),
    setCardRevoked: async () => err(),
    listAdminLogs: async () => err(),
    listDemoEmails: async () => err(),
    exportCsv: async () => err(),
    resetDemoData: async () => err(),
    getLatestSeedToken: async () => null,
  };
}
