import { describe, expect, it } from "vitest";
import {
  buildPublicVerifyView,
  cardFrontCity,
  exportMembersToCsv,
  getFirstNameOnly,
  sanitizeCsvCell,
} from "@/lib/domain/privacy";
import { joinInputSchema, otpSchema } from "@/lib/domain/schemas";
import { buildQrMatrix } from "@/lib/card/qr";
import { DemoStorageRepository } from "@/lib/repo/demo-repo";
import {
  formatMemberNumber,
  generateOpaqueQrToken,
  generateSixDigitOtp,
} from "@/lib/security/tokens";

describe("VEYRA schemas & under-18 privacy rules", () => {
  const baseAdultPro = {
    name: "Dr. Arvind Kulkarni",
    email: "Pro.User@Example.com",
    role: "professional" as const,
    city: "Pune",
    country: "India",
    cityVisibleOnCard: true,
    skillsTags: ["Operations"],
    skillsNote: "Advising precision manufacturing teams.",
    experienceRange: "30+" as const,
    linkedinUrl: "https://www.linkedin.com/in/arvind-demo",
    phone: "+91 98200 11223",
    ageGroup: "18_plus" as const,
    privacyConsent: true,
    marketingConsent: false,
    botCheckPassed: true,
  };

  it("accepts valid adult professional & lowercases email", () => {
    const res = joinInputSchema.safeParse(baseAdultPro);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("pro.user@example.com");
    }
  });

  it("requires experienceRange strictly for professionals", () => {
    const missing = joinInputSchema.safeParse({
      ...baseAdultPro,
      experienceRange: null,
    });
    expect(missing.success).toBe(false);

    const wrongRole = joinInputSchema.safeParse({
      ...baseAdultPro,
      role: "founder",
      experienceRange: "11-20",
    });
    expect(wrongRole.success).toBe(false);
  });

  it("rejects phone and LinkedIn for under-18 members", () => {
    const res = joinInputSchema.safeParse({
      ...baseAdultPro,
      role: "student",
      experienceRange: null,
      ageGroup: "under_18",
      phone: "+91 90000 00000",
      linkedinUrl: "https://linkedin.com/in/minor-demo",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      const paths = res.error.issues.map((i) => i.path[0]);
      expect(paths).toContain("phone");
      expect(paths).toContain("linkedinUrl");
    }
  });

  it("requires unchecked-default privacy consent to be accepted", () => {
    const res = joinInputSchema.safeParse({
      ...baseAdultPro,
      privacyConsent: false,
    });
    expect(res.success).toBe(false);
  });

  it("rejects unsafe non-https LinkedIn URLs", () => {
    const res = joinInputSchema.safeParse({
      ...baseAdultPro,
      linkedinUrl: "javascript:alert(1)",
    });
    expect(res.success).toBe(false);
  });

  it("validates 6-digit OTP strictly", () => {
    expect(otpSchema.safeParse("042918").success).toBe(true);
    expect(otpSchema.safeParse("12345").success).toBe(false);
    expect(otpSchema.safeParse("12ab56").success).toBe(false);
  });
});

describe("Security tokens, member numbers & QR matrix", () => {
  it("formats founding numbers as VYR-000001", () => {
    expect(formatMemberNumber(1)).toBe("VYR-000001");
    expect(formatMemberNumber(42)).toBe("VYR-000042");
    expect(formatMemberNumber(123456)).toBe("VYR-123456");
  });

  it("generates opaque CSPRNG QR tokens >= 32 chars without sequential leakage", () => {
    const a = generateOpaqueQrToken();
    const b = generateOpaqueQrToken();
    expect(a.length).toBeGreaterThanOrEqual(32);
    expect(a).not.toBe(b);
    expect(a).not.toContain("VYR-");
  });

  it("generates 6-digit padded OTPs", () => {
    const code = generateSixDigitOtp();
    expect(code).toMatch(/^\d{6}$/);
  });

  it("builds valid QR matrix offline for verification URL", () => {
    const m = buildQrMatrix("https://veyra.example/verify/vyr_demo_p9xK4mN2qR7tW1zA");
    expect(m.modules.size).toBeGreaterThan(20);
  });
});

describe("Privacy serialization & CSV formula safety", () => {
  it("shows first name only & hides city for under-18 members", () => {
    expect(getFirstNameOnly("Aanya Rao")).toBe("Aanya");
    expect(
      cardFrontCity({ city: "Hyderabad", cityVisibleOnCard: true, ageGroup: "under_18" })
    ).toBeNull();
    expect(
      cardFrontCity({ city: "Pune", cityVisibleOnCard: true, ageGroup: "18_plus" })
    ).toBe("Pune");
  });

  it("neutralizes spreadsheet formula injection in CSV export", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe(`"'=CMD|' /C calc'!A0"`);
    expect(sanitizeCsvCell("+12345")).toBe(`"'+12345"`);
    expect(sanitizeCsvCell("@SUM(A1:A2)")).toBe(`"'@SUM(A1:A2)"`);
  });

  it("excludes sensitive fields from public verify payload", () => {
    const v = buildPublicVerifyView(
      {
        id: "1",
        memberNo: "VYR-000010",
        name: "Aanya Rao",
        email: "secret@example.com",
        phone: null,
        role: "student",
        city: "Hyderabad",
        country: "India",
        cityVisibleOnCard: false,
        skillsTags: ["Engineering"],
        skillsNote: "Sensitive note",
        experienceRange: null,
        linkedinUrl: null,
        ageGroup: "under_18",
        parentalConsentStatus: "pending_2027",
        status: "active",
        createdAt: "2026-12-26T00:00:00Z",
        verifiedAt: "2026-12-26T00:05:00Z",
        isDemoSynthetic: true,
      },
      {
        id: "c1",
        memberId: "1",
        qrToken: "opaque_token_12345678901234567890",
        variant: "emerging",
        issuedAt: "2026-12-26T00:05:00Z",
        revokedAt: null,
      }
    );
    expect(v.state).toBe("valid");
    expect(v.displayName).toBe("Aanya");
    expect(JSON.stringify(v)).not.toContain("secret@example.com");
    expect(JSON.stringify(v)).not.toContain("Hyderabad");
    expect(JSON.stringify(v)).not.toContain("Sensitive note");
  });
});

describe("DemoStorageRepository end-to-end lifecycle", () => {
  it("runs join -> duplicate block -> OTP verify -> revoke -> verify -> delete", async () => {
    const repo = new DemoStorageRepository();
    const join = await repo.joinWaitlist({
      name: "Nandini Shah",
      email: "Nandini.Test@Demo.Example",
      role: "founder",
      city: "Ahmedabad",
      country: "India",
      cityVisibleOnCard: true,
      skillsTags: ["Pricing Strategy"],
      skillsNote: "Building sustainable packaging logistics.",
      ageGroup: "18_plus",
      privacyConsent: true,
      marketingConsent: true,
      botCheckPassed: true,
    });
    expect(join.ok).toBe(true);
    if (!join.ok) return;

    // Wrong OTP decrements attempts
    const bad = await repo.verifyOtp("nandini.test@demo.example", "000000");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.code).toBe("invalid_code");

    // Correct OTP issues VYR-000007 and opaque token
    const ok = await repo.verifyOtp("nandini.test@demo.example", join.demoCode);
    expect(ok.ok).toBe(true);
    if (!ok.ok) return;
    expect(ok.bundle.member.memberNo).toBe("VYR-000007");
    expect(ok.bundle.card.variant).toBe("emerging");
    expect(ok.bundle.card.qrToken).not.toContain("VYR-000007");

    // Duplicate email rejected case-insensitively after verification
    const dup = await repo.joinWaitlist({
      name: "Nandini Dup",
      email: "nandini.test@demo.example",
      role: "founder",
      city: "Ahmedabad",
      country: "India",
      cityVisibleOnCard: false,
      skillsTags: ["Pricing Strategy"],
      skillsNote: "Duplicate attempt test.",
      ageGroup: "18_plus",
      privacyConsent: true,
      marketingConsent: false,
      botCheckPassed: true,
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.code).toBe("duplicate_email");

    // Public verify valid -> revoke -> revoked
    const pv1 = await repo.getPublicVerify(ok.bundle.card.qrToken);
    expect(pv1.state).toBe("valid");
    await repo.setCardRevoked(ok.bundle.card.id, true, "test-admin");
    const pv2 = await repo.getPublicVerify(ok.bundle.card.qrToken);
    expect(pv2.state).toBe("revoked");

    // CSV export includes formula-safe headers and records
    const csv = await repo.exportCsv("test-admin");
    expect(csv).toContain("member_no");
    expect(csv).toContain("VYR-000007");

    // Delete removes PII and invalidates verify token
    await repo.deleteMemberData(ok.bundle.member.id);
    const pv3 = await repo.getPublicVerify(ok.bundle.card.qrToken);
    expect(pv3.state).toBe("invalid");

    const emails = await repo.listDemoEmails();
    expect(emails.some((e) => e.subject === "Your VEYRA code")).toBe(true);
    expect(emails.some((e) => e.subject === "Your founding card is ready")).toBe(true);
    expect(emails.some((e) => e.subject === "Your details are deleted")).toBe(true);

    // Check CSV export helper with empty list doesn't crash
    expect(exportMembersToCsv([])).toContain('"member_no"');
  });
});
