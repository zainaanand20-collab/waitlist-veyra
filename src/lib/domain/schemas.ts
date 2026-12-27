import { z } from "zod";

export const memberRoleSchema = z.enum([
  "professional",
  "student",
  "founder",
  "small_business",
]);

export const ageGroupSchema = z.enum(["under_18", "18_plus"]);

export const experienceRangeSchema = z.enum(["5-10", "11-20", "21-30", "30+"]);

export const linkedinUrlSchema = z
  .string()
  .trim()
  .max(200, "LinkedIn URL is too long.")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return (
          u.protocol === "https:" &&
          (u.hostname === "linkedin.com" || u.hostname.endsWith(".linkedin.com"))
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid https://linkedin.com profile URL." }
  );

export const phoneSchema = z
  .string()
  .trim()
  .max(24, "Phone number is too long.")
  .refine(
    (val) => {
      if (!val) return true;
      return /^[+0-9()\s-]{7,20}$/.test(val);
    },
    { message: "Enter a valid phone number or leave it blank." }
  );

export const joinInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(120, "Please keep your name under 120 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address."),
    role: memberRoleSchema,
    city: z
      .string()
      .trim()
      .min(2, "Please enter your city.")
      .max(80, "City name is too long."),
    country: z
      .string()
      .trim()
      .min(2, "Please enter your country.")
      .max(80, "Country name is too long."),
    cityVisibleOnCard: z.boolean().default(false),
    skillsTags: z
      .array(z.string().trim().min(1).max(40))
      .min(1, "Select at least one area of focus.")
      .max(6, "Select up to 6 focus areas."),
    skillsNote: z
      .string()
      .trim()
      .min(6, "Add one short line describing what you offer or seek.")
      .max(200, "Please keep this line concise (under 200 characters)."),
    experienceRange: experienceRangeSchema.nullable().optional(),
    linkedinUrl: z.string().trim().optional().default(""),
    phone: z.string().trim().optional().default(""),
    ageGroup: ageGroupSchema,
    privacyConsent: z.boolean().refine((v) => v === true, {
      message: "Please read and accept the privacy notice to join the waitlist.",
    }),
    marketingConsent: z.boolean().default(false),
    referralCode: z.string().trim().max(40).optional(),
    botCheckPassed: z.boolean().refine((v) => v === true, {
      message: "Please complete the quick verification check.",
    }),
  })
  .superRefine((data, ctx) => {
    // Experience range required ONLY for professionals
    if (data.role === "professional" && !data.experienceRange) {
      ctx.addIssue({
        code: "custom",
        path: ["experienceRange"],
        message: "Please select your years of experience.",
      });
    }
    if (data.role !== "professional" && data.experienceRange) {
      ctx.addIssue({
        code: "custom",
        path: ["experienceRange"],
        message: "Years of experience applies to professionals only.",
      });
    }

    // Under-18 safety rules (PDF p.4)
    if (data.ageGroup === "under_18") {
      if (data.phone && data.phone.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "Phone numbers are not collected for members under 18.",
        });
      }
      if (data.linkedinUrl && data.linkedinUrl.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["linkedinUrl"],
          message: "LinkedIn profiles are not collected for members under 18.",
        });
      }
    } else {
      const pRes = phoneSchema.safeParse(data.phone);
      if (!pRes.success) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: pRes.error.issues[0]?.message ?? "Invalid phone number.",
        });
      }
      const lRes = linkedinUrlSchema.safeParse(data.linkedinUrl);
      if (!lRes.success) {
        ctx.addIssue({
          code: "custom",
          path: ["linkedinUrl"],
          message: lRes.error.issues[0]?.message ?? "Invalid LinkedIn URL.",
        });
      }
    }
  });

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Please enter all 6 digits of your verification code.");

export const memberPatchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  country: z.string().trim().min(2).max(80).optional(),
  cityVisibleOnCard: z.boolean().optional(),
  skillsNote: z.string().trim().min(6).max(200).optional(),
  phone: phoneSchema.nullable().optional(),
  linkedinUrl: linkedinUrlSchema.nullable().optional(),
});
