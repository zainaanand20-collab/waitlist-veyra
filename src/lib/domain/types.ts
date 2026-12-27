export type MemberRole =
  | "professional"
  | "student"
  | "founder"
  | "small_business";

export type AgeGroup = "under_18" | "18_plus";

export type ExperienceRange = "5-10" | "11-20" | "21-30" | "30+";

export type CardVariant = "professional" | "emerging";

export type MemberStatus = "pending" | "active" | "revoked" | "deleted";

export type ParentalConsentStatus = "not_required" | "pending_2027" | "verified";

export type ConsentPurpose =
  | "privacy_notice"
  | "marketing_updates"
  | "parental_consent";

export interface MemberRecord {
  id: string;
  memberNo: string | null;
  name: string;
  email: string;
  phone: string | null;
  role: MemberRole;
  city: string;
  country: string;
  cityVisibleOnCard: boolean;
  skillsTags: string[];
  skillsNote: string;
  experienceRange: ExperienceRange | null;
  linkedinUrl: string | null;
  ageGroup: AgeGroup;
  parentalConsentStatus: ParentalConsentStatus;
  status: MemberStatus;
  createdAt: string;
  verifiedAt: string | null;
  referredByCode?: string | null;
  isDemoSynthetic: boolean;
}

export interface CardRecord {
  id: string;
  memberId: string;
  qrToken: string;
  variant: CardVariant;
  issuedAt: string;
  revokedAt: string | null;
}

export interface ConsentRecord {
  id: string;
  memberId: string;
  purpose: ConsentPurpose;
  noticeVersion: string;
  givenAt: string;
  withdrawnAt: string | null;
}

export interface ReferralRecord {
  referrerId: string;
  referredId: string;
  createdAt: string;
}

export interface AppEventRecord {
  id: string;
  type: "visit" | "form_start" | "join" | "verify" | "share" | "download";
  memberId: string | null;
  source: string;
  createdAt: string;
}

export interface AdminLogRecord {
  id: string;
  adminId: string;
  action: "revoke_card" | "reinstate_card" | "export_csv" | "reset_demo" | "view_member";
  recordId: string | null;
  note: string;
  at: string;
}

export interface DemoEmailMessage {
  id: string;
  to: string;
  kind: "code" | "welcome" | "deleted" | "signin_link";
  subject: string;
  body: string;
  code?: string;
  actionUrl?: string;
  sentAt: string;
}

export interface OtpChallengeRecord {
  memberId: string;
  email: string;
  code: string;
  expiresAt: string;
  attempts: number;
  lastSentAt: string;
  consumedAt: string | null;
}

export interface JoinInput {
  name: string;
  email: string;
  role: MemberRole;
  city: string;
  country: string;
  cityVisibleOnCard: boolean;
  skillsTags: string[];
  skillsNote: string;
  experienceRange?: ExperienceRange | null;
  linkedinUrl?: string;
  phone?: string;
  ageGroup: AgeGroup;
  privacyConsent: boolean;
  marketingConsent: boolean;
  referralCode?: string;
  /** Simulated bot check token */
  botCheckPassed: boolean;
}

export interface MemberPatch {
  name?: string;
  city?: string;
  country?: string;
  cityVisibleOnCard?: boolean;
  skillsNote?: string;
  phone?: string | null;
  linkedinUrl?: string | null;
}

export interface PublicVerifyView {
  state: "valid" | "revoked" | "invalid";
  displayName?: string;
  role?: MemberRole;
  memberNo?: string;
  status?: "active" | "revoked";
  disclaimer: string;
  isUnder18Redacted?: boolean;
  isDemoSynthetic?: boolean;
}

export interface MemberBundle {
  member: MemberRecord;
  card: CardRecord;
  consents: ConsentRecord[];
}

export interface AdminQuery {
  search?: string;
  role?: MemberRole | "all";
  status?: MemberStatus | "all";
  ageGroup?: AgeGroup | "all";
}

export interface AdminMemberRow {
  member: MemberRecord;
  card: CardRecord | null;
  privacyConsent: ConsentRecord | null;
  marketingConsent: ConsentRecord | null;
}

export type RoleLabelMap = Record<MemberRole, string>;

export const ROLE_LABELS: RoleLabelMap = {
  professional: "Professional",
  student: "Student",
  founder: "Founder",
  small_business: "Small Business",
};

export function cardVariantForRole(role: MemberRole): CardVariant {
  return role === "professional" ? "professional" : "emerging";
}
