import { CARD_SPEC } from "@/design/tokens";
import type {
  AdminLogRecord,
  CardRecord,
  ConsentRecord,
  DemoEmailMessage,
  MemberRecord,
  OtpChallengeRecord,
  ReferralRecord,
} from "@/lib/domain/types";

export interface DemoDatabaseState {
  version: number;
  nextMemberSeq: number;
  activeSessionMemberId: string | null;
  pendingEmail: string | null;
  members: MemberRecord[];
  cards: CardRecord[];
  consents: ConsentRecord[];
  referrals: ReferralRecord[];
  otpChallenges: OtpChallengeRecord[];
  adminLogs: AdminLogRecord[];
  emails: DemoEmailMessage[];
}

/**
 * Deterministic synthetic seed dataset for founder demonstrations.
 * Clearly flagged isDemoSynthetic=true — NEVER represents real users or traction.
 */
export function createSeedState(): DemoDatabaseState {
  const members: MemberRecord[] = [
    {
      id: "seed-mem-001",
      memberNo: "VYR-000001",
      name: "Dr. Arvind Kulkarni",
      email: "arvind.kulkarni@demo.veyra.example",
      phone: "+91 98200 00101",
      role: "professional",
      city: "Pune",
      country: "India",
      cityVisibleOnCard: true,
      skillsTags: ["Manufacturing", "Operations", "Supply Chain"],
      skillsNote: "Retired plant director advising independent precision manufacturers.",
      experienceRange: "30+",
      linkedinUrl: "https://www.linkedin.com/in/arvind-kulkarni-demo",
      ageGroup: "18_plus",
      parentalConsentStatus: "not_required",
      status: "active",
      createdAt: "2026-12-20T09:15:00.000Z",
      verifiedAt: "2026-12-20T09:18:10.000Z",
      isDemoSynthetic: true,
    },
    {
      id: "seed-mem-002",
      memberNo: "VYR-000002",
      name: "Meera Deshmukh",
      email: "meera.deshmukh@demo.veyra.example",
      phone: "+91 98111 00202",
      role: "professional",
      city: "Bengaluru",
      country: "India",
      cityVisibleOnCard: true,
      skillsTags: ["Finance & Accounting", "Business Strategy"],
      skillsNote: "Former CFO guiding early founders on unit economics and governance.",
      experienceRange: "21-30",
      linkedinUrl: "https://www.linkedin.com/in/meera-deshmukh-demo",
      ageGroup: "18_plus",
      parentalConsentStatus: "not_required",
      status: "active",
      createdAt: "2026-12-21T11:30:00.000Z",
      verifiedAt: "2026-12-21T11:32:44.000Z",
      isDemoSynthetic: true,
    },
    {
      id: "seed-mem-003",
      memberNo: "VYR-000003",
      name: "Kabir Malhotra",
      email: "kabir.malhotra@demo.veyra.example",
      phone: null,
      role: "founder",
      city: "Mumbai",
      country: "India",
      cityVisibleOnCard: true,
      skillsTags: ["Go-To-Market", "Pricing Strategy"],
      skillsNote: "Seeking candid counsel from B2B distribution veterans.",
      experienceRange: null,
      linkedinUrl: "https://www.linkedin.com/in/kabir-malhotra-demo",
      ageGroup: "18_plus",
      parentalConsentStatus: "not_required",
      status: "active",
      createdAt: "2026-12-22T07:45:00.000Z",
      verifiedAt: "2026-12-22T07:47:15.000Z",
      isDemoSynthetic: true,
    },
    {
      id: "seed-mem-004",
      memberNo: "VYR-000004",
      name: "Aanya Rao",
      email: "aanya.rao@demo.veyra.example",
      phone: null,
      role: "student",
      city: "Hyderabad",
      country: "India",
      cityVisibleOnCard: false,
      skillsTags: ["Career Guidance", "Software Engineering"],
      skillsNote: "Class 12 student interested in embedded systems and engineering craft.",
      experienceRange: null,
      linkedinUrl: null,
      ageGroup: "under_18",
      parentalConsentStatus: "pending_2027",
      status: "active",
      createdAt: "2026-12-23T14:20:00.000Z",
      verifiedAt: "2026-12-23T14:23:02.000Z",
      isDemoSynthetic: true,
    },
    {
      id: "seed-mem-005",
      memberNo: "VYR-000005",
      name: "Deccan Loom Studio",
      email: "hello@deccanloom.demo.veyra.example",
      phone: "+91 90000 00505",
      role: "small_business",
      city: "Jaipur",
      country: "India",
      cityVisibleOnCard: true,
      skillsTags: ["Operations & SOPs", "Export", "Cash Flow & Margins"].slice(0, 2),
      skillsNote: "Family textile workshop preparing for direct export standards.",
      experienceRange: null,
      linkedinUrl: null,
      ageGroup: "18_plus",
      parentalConsentStatus: "not_required",
      status: "active",
      createdAt: "2026-12-24T06:00:00.000Z",
      verifiedAt: "2026-12-24T06:04:00.000Z",
      isDemoSynthetic: true,
    },
    {
      id: "seed-mem-006",
      memberNo: "VYR-000006",
      name: "Rohan Iyer",
      email: "rohan.iyer@demo.veyra.example",
      phone: null,
      role: "founder",
      city: "Chennai",
      country: "India",
      cityVisibleOnCard: false,
      skillsTags: ["Supply Chain Setup"],
      skillsNote: "Sample revoked card entry for demonstrating QR revocation flow.",
      experienceRange: null,
      linkedinUrl: null,
      ageGroup: "18_plus",
      parentalConsentStatus: "not_required",
      status: "revoked",
      createdAt: "2026-12-24T15:00:00.000Z",
      verifiedAt: "2026-12-24T15:02:00.000Z",
      isDemoSynthetic: true,
    },
  ];

  const cards: CardRecord[] = [
    {
      id: "seed-card-001",
      memberId: "seed-mem-001",
      qrToken: "vyr_demo_p9xK4mN2qR7tW1zA8cE5hJ3u",
      variant: "professional",
      issuedAt: "2026-12-20T09:18:10.000Z",
      revokedAt: null,
    },
    {
      id: "seed-card-002",
      memberId: "seed-mem-002",
      qrToken: "vyr_demo_b4fL8sV1xZ6nC0pQ3wM9yT2k",
      variant: "professional",
      issuedAt: "2026-12-21T11:32:44.000Z",
      revokedAt: null,
    },
    {
      id: "seed-card-003",
      memberId: "seed-mem-003",
      qrToken: "vyr_demo_k7dG2hJ5mP9rS4vX8zB1cN6q",
      variant: "emerging",
      issuedAt: "2026-12-22T07:47:15.000Z",
      revokedAt: null,
    },
    {
      id: "seed-card-004",
      memberId: "seed-mem-004",
      qrToken: "vyr_demo_u2wA5yC8eG1jL4nQ7tV0xZ3m",
      variant: "emerging",
      issuedAt: "2026-12-23T14:23:02.000Z",
      revokedAt: null,
    },
    {
      id: "seed-card-005",
      memberId: "seed-mem-005",
      qrToken: "vyr_demo_f9hK3mN6pS0uW4zB7dE2gJ5r",
      variant: "emerging",
      issuedAt: "2026-12-24T06:04:00.000Z",
      revokedAt: null,
    },
    {
      id: "seed-card-006",
      memberId: "seed-mem-006",
      qrToken: "vyr_demo_revoked_X1zA4cE7hJ0mP3rS",
      variant: "emerging",
      issuedAt: "2026-12-24T15:02:00.000Z",
      revokedAt: "2026-12-25T10:00:00.000Z",
    },
  ];

  const consents: ConsentRecord[] = members.flatMap((m, idx) => {
    const base: ConsentRecord[] = [
      {
        id: `seed-con-p-${idx}`,
        memberId: m.id,
        purpose: "privacy_notice",
        noticeVersion: CARD_SPEC.noticeVersion,
        givenAt: m.createdAt,
        withdrawnAt: null,
      },
    ];
    if (idx % 2 === 0 && m.ageGroup === "18_plus") {
      base.push({
        id: `seed-con-m-${idx}`,
        memberId: m.id,
        purpose: "marketing_updates",
        noticeVersion: CARD_SPEC.noticeVersion,
        givenAt: m.createdAt,
        withdrawnAt: null,
      });
    }
    return base;
  });

  const adminLogs: AdminLogRecord[] = [
    {
      id: "seed-log-001",
      adminId: "demo-founder-admin",
      action: "revoke_card",
      recordId: "seed-card-006",
      note: "Marked sample card VYR-000006 revoked to demonstrate public verification state.",
      at: "2026-12-25T10:00:00.000Z",
    },
  ];

  return {
    version: 1,
    nextMemberSeq: 7,
    activeSessionMemberId: null,
    pendingEmail: null,
    members,
    cards,
    consents,
    referrals: [],
    otpChallenges: [],
    adminLogs,
    emails: [],
  };
}
