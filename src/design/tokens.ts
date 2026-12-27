/**
 * VEYRA — Canonical Design Tokens (Single Source of Truth)
 * Consumed by: Tailwind CSS globals, Three.js materials & GLSL shaders,
 * deterministic 2D Canvas card renderer, and HTML email templates.
 */

export const VEYRA_COLORS = {
  ink: "#0E1A20",
  inkAbyss: "#091116",
  inkSurface: "#13232B",
  inkElevated: "#182D37",
  teal: "#1F4A5A",
  tealDeep: "#12303B",
  tealRim: "#3B778C",
  /** Approved primary brand gold (DEC-001) */
  gold: "#C9A96B",
  goldLight: "#EBE0A0",
  goldMuted: "#9F834E",
  ivory: "#F4EFE3",
  ivoryMuted: "#D2CCBE",
  textMuted: "#A9B4B8",
  ivoryPaper: "#FAF7F0",
  ivoryEdge: "#E6DEC9",
  ivoryClearing: "#F0E9DA",
  // Restrained semantic tokens harmonised to VEYRA palette
  statusActiveDark: "#8EC5B6",
  statusActiveLight: "#184E43",
  statusWarnDark: "#EBE0A0",
  statusWarnLight: "#6E5420",
  statusErrorDark: "#E89A86",
  statusErrorLight: "#8F2F20",
  // Optical Liquid Glass tokens (LG-01..LG-04 HTML mirrors)
  glassTintClear: "rgba(244, 239, 227, 0.045)",
  glassTintTeal: "rgba(18, 46, 57, 0.56)",
  glassTintTealStrong: "rgba(14, 26, 32, 0.78)",
  glassTintIvory: "rgba(244, 239, 227, 0.72)",
  glassEdgeTop: "rgba(244, 239, 227, 0.30)",
  glassEdgeBottom: "rgba(201, 169, 107, 0.18)",
} as const;

export const VEYRA_COPY = {
  brand: "VEYRA",
  tagline: "Where Experience Continues.",
  heroHeadline: "Your experience isn’t done yet.",
  heroSupport:
    "A founding network connecting seasoned professionals who still have decades of wisdom to offer with students, founders and small businesses ready to build.",
  primaryCta: "Claim your founding card",
  formTitle: "Join the waitlist.",
  formSubmit: "Get my card",
  successHeadline: "You’re on the list. Welcome to VEYRA.",
  verifyDisclaimer:
    "This card confirms waitlist membership, not verified professional credentials.",
  demoNotice: "Founder Prototype · Synthetic Demo Mode (no real data collected)",
  privacyDraftBanner:
    "Draft notice pending founder and independent legal review before launch.",
  parentalConsentDeadline: "13 May 2027",
  benefitsNote:
    "Founding benefits will be confirmed before launch. Waitlist membership registers your early interest without charging a fee or promising unconfirmed perks.",
  meaningLetters: [
    { letter: "V", word: "Convergence", note: "Two paths meet with intention" },
    { letter: "E", word: "Expertise", note: "Hard-won judgement put to work" },
    { letter: "Y", word: "You", note: "Every chapter holds agency" },
    { letter: "R", word: "Reach", note: "Wisdom crossing generations" },
    { letter: "A", word: "Alliance", note: "Mutual trust over transactions" },
  ],
  steps: [
    {
      index: "01",
      text: "Join as a professional, student, founder or small business.",
      detail: "Share your city, focus areas, and what you bring or seek.",
    },
    {
      index: "02",
      text: "Get your VEYRA founding member card.",
      detail: "Issued upon email verification in Teal & Gold or Ivory & Teal.",
    },
    {
      index: "03",
      text: "Be among the first to hear when we open.",
      detail: "Early-access launch updates as VEYRA prepares its first cohorts.",
    },
  ],
  audiences: [
    {
      id: "professional" as const,
      label: "Professionals",
      shortLabel: "Professionals",
      eyebrow: "Accumulated Experience",
      title: "Retirement should never retire your judgement.",
      description:
        "Decades of operational leadership, engineering, finance, craft, and mentorship remain deeply valuable. Guide real builders on your terms when VEYRA opens.",
      cardEdition: "Deep Teal & Gold Edition",
      cardVariant: "professional" as const,
      valuePoints: [
        "Contribute advisory clarity without full-time corporate friction",
        "Choose the industries, founders, and problems worth your hours",
        "Preserve professional identity and purpose across the next chapter",
      ],
      cta: "Join as a Professional",
    },
    {
      id: "student" as const,
      label: "Students",
      shortLabel: "Students",
      eyebrow: "Emerging Potential",
      title: "Learn what textbooks never had to survive.",
      description:
        "Speak directly with practitioners who have already navigated careers, failures, and inflection points. Turn curiosity into disciplined readiness.",
      cardEdition: "Ivory & Teal Edition",
      cardVariant: "emerging" as const,
      valuePoints: [
        "Trade guesswork for candid perspective from seasoned practitioners",
        "Build thoughtful judgement early across disciplines",
        "Protected under-18 participation with strict privacy defaults",
      ],
      cta: "Join as a Student",
    },
    {
      id: "founder" as const,
      label: "Founders",
      shortLabel: "Founders",
      eyebrow: "Building From Zero",
      title: "Borrow forty years of pattern recognition.",
      description:
        "Early companies stall on avoidable mistakes. VEYRA aims to pair ambitious founders with calm, experienced operators who have seen those corners before.",
      cardEdition: "Ivory & Teal Edition",
      cardVariant: "emerging" as const,
      valuePoints: [
        "Pressure-test hiring, pricing, and go-to-market assumptions early",
        "Find steady counsel from leaders who have weathered real cycles",
        "Move with sharper conviction and fewer costly detours",
      ],
      cta: "Join as a Founder",
    },
    {
      id: "small_business" as const,
      label: "Small Businesses",
      shortLabel: "Small Businesses",
      eyebrow: "Enduring Enterprise",
      title: "Senior perspective, sized for growing teams.",
      description:
        "Independent businesses deserve the calibre of operations, finance, and strategy counsel usually locked inside large enterprises.",
      cardEdition: "Ivory & Teal Edition",
      cardVariant: "emerging" as const,
      valuePoints: [
        "Strengthen processes, margins, and governance pragmatically",
        "Access experienced guidance without executive retainer bloat",
        "Ground growth decisions in durable real-world craft",
      ],
      cta: "Join as a Small Business",
    },
  ],
  // Role-specific ambient Sunset Scroll accent tints (strictly VEYRA palette family)
  roleTints: {
    professional: "#244D5A",
    student: "#285866",
    founder: "#2B4A4A",
    small_business: "#1C4654",
  } as Record<"professional" | "student" | "founder" | "small_business", string>,
} as const;

export const CARD_SPEC = {
  /** Logical face dimensions from PDF p.5 */
  width: 1012,
  height: 638,
  aspectRatio: 1012 / 638,
  cornerRadius: 38,
  /** 3D world-space dimensions preserving 1012:638 exact ratio */
  worldWidth: 3.172,
  worldHeight: 2.0,
  worldThickness: 0.032,
  worldRadius: 0.119,
  /** Deterministic social PNG export canvases (PDF p.2) */
  exportSquare: { width: 1080, height: 1080 },
  exportStory: { width: 1080, height: 1920 },
  noticeVersion: "2026-12-26-draft-v1",
} as const;

export const SKILL_TAG_OPTIONS: Record<
  "professional" | "student" | "founder" | "small_business",
  readonly string[]
> = {
  professional: [
    "Business Strategy",
    "Finance & Accounting",
    "Operations",
    "Product & Engineering",
    "Sales & GTM",
    "HR & Leadership",
    "Legal & Compliance",
    "Manufacturing",
    "Healthcare",
    "Architecture & Design",
    "Education & Mentoring",
    "Supply Chain",
  ],
  student: [
    "Career Guidance",
    "CV & Interviews",
    "Product Design",
    "Software Engineering",
    "Business Fundamentals",
    "Research Methods",
    "Public Speaking",
    "Entrepreneurship",
    "Finance Basics",
    "Portfolio Review",
  ],
  founder: [
    "Go-to-Market",
    "Fundraising Readiness",
    "Financial Modelling",
    "Hiring & Culture",
    "Supply Chain Setup",
    "Enterprise Sales",
    "Pricing Strategy",
    "Operations Scaling",
    "Product Architecture",
    "Regulatory Guidance",
  ],
  small_business: [
    "Cash Flow & Margins",
    "Operations & SOPs",
    "Local Marketing",
    "Team Management",
    "Vendor Negotiation",
    "Digital Transition",
    "Customer Retention",
    "Expansion Planning",
    "Quality Systems",
    "Succession Planning",
  ],
};

export const EXPERIENCE_RANGES = ["5-10", "11-20", "21-30", "30+"] as const;

export const APP_ORIGIN_PLACEHOLDER =
  process.env.NEXT_PUBLIC_APP_ORIGIN || "https://veyra.example";
