import { VEYRA_COPY } from "@/design/tokens";
import type {
  AdminMemberRow,
  CardRecord,
  MemberRecord,
  PublicVerifyView,
} from "./types";

/**
 * Extracts first name safely for under-18 public verification views (PDF p.4).
 */
export function getFirstNameOnly(fullName: string): string {
  const cleaned = fullName.trim().split(/\s+/)[0] ?? "";
  return cleaned || "Member";
}

/**
 * Builds the strictly minimised public verification payload.
 * Never leaks email, phone, LinkedIn, skills, city, or joining month.
 */
export function buildPublicVerifyView(
  member: MemberRecord | null,
  card: CardRecord | null
): PublicVerifyView {
  if (!member || !card || member.status === "deleted" || !member.memberNo) {
    return {
      state: "invalid",
      disclaimer: VEYRA_COPY.verifyDisclaimer,
    };
  }

  const isRevoked = Boolean(card.revokedAt) || member.status === "revoked";
  const isUnder18 = member.ageGroup === "under_18";

  return {
    state: isRevoked ? "revoked" : "valid",
    displayName: isUnder18 ? getFirstNameOnly(member.name) : member.name,
    role: member.role,
    memberNo: member.memberNo,
    status: isRevoked ? "revoked" : "active",
    disclaimer: VEYRA_COPY.verifyDisclaimer,
    isUnder18Redacted: isUnder18,
    isDemoSynthetic: member.isDemoSynthetic,
  };
}

/**
 * Returns the city string to print on the card front, honouring opt-in & under-18 defaults.
 */
export function cardFrontCity(member: Pick<MemberRecord, "city" | "cityVisibleOnCard" | "ageGroup">): string | null {
  if (member.ageGroup === "under_18") return null;
  if (!member.cityVisibleOnCard) return null;
  return member.city.trim() || null;
}

/**
 * Prevents CSV spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function sanitizeCsvCell(raw: string | number | boolean | null | undefined): string {
  const str = raw == null ? "" : String(raw);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function exportMembersToCsv(rows: AdminMemberRow[]): string {
  const headers = [
    "member_no",
    "name",
    "email",
    "role",
    "age_group",
    "parental_consent_status",
    "city",
    "country",
    "experience_range",
    "skills_tags",
    "skills_note",
    "status",
    "card_variant",
    "card_revoked_at",
    "privacy_consent_at",
    "marketing_consent_active",
    "created_at",
    "verified_at",
  ];
  const lines = [headers.map((h) => sanitizeCsvCell(h)).join(",")];
  for (const r of rows) {
    const mktActive =
      Boolean(r.marketingConsent) && !r.marketingConsent?.withdrawnAt;
    lines.push(
      [
        r.member.memberNo ?? "",
        r.member.name,
        r.member.email,
        r.member.role,
        r.member.ageGroup,
        r.member.parentalConsentStatus,
        r.member.city,
        r.member.country,
        r.member.experienceRange ?? "",
        r.member.skillsTags.join(" | "),
        r.member.skillsNote,
        r.member.status,
        r.card?.variant ?? "",
        r.card?.revokedAt ?? "",
        r.privacyConsent?.givenAt ?? "",
        mktActive ? "yes" : "no",
        r.member.createdAt,
        r.member.verifiedAt ?? "",
      ]
        .map((c) => sanitizeCsvCell(c))
        .join(",")
    );
  }
  return lines.join("\r\n");
}
