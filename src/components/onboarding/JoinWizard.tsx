"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, WifiOff } from "lucide-react";
import {
  EXPERIENCE_RANGES,
  SKILL_TAG_OPTIONS,
  VEYRA_COPY,
} from "@/design/tokens";
import type {
  AgeGroup,
  ExperienceRange,
  MemberRole,
} from "@/lib/domain/types";
import { demoRepo } from "@/lib/repo/demo-repo";
import { sceneStore } from "@/scene/scene-store";
import { Button, Eyebrow, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

const DRAFT_KEY = "veyra_join_draft_v1";

interface DraftState {
  role: MemberRole;
  ageGroup: AgeGroup;
  name: string;
  email: string;
  city: string;
  country: string;
  cityVisibleOnCard: boolean;
  skillsTags: string[];
  skillsNote: string;
  experienceRange: ExperienceRange | "";
  linkedinUrl: string;
  phone: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
  botCheckPassed: boolean;
}

const DEFAULT_DRAFT: DraftState = {
  role: "professional",
  ageGroup: "18_plus",
  name: "",
  email: "",
  city: "",
  country: "India",
  cityVisibleOnCard: true,
  skillsTags: [],
  skillsNote: "",
  experienceRange: "",
  linkedinUrl: "",
  phone: "",
  privacyConsent: false,
  marketingConsent: false,
  botCheckPassed: false,
};

const STEPS = [
  "Who you are",
  "Identity & city",
  "Focus & expertise",
  "Optional contact",
  "Review & consent",
] as const;

/** Signature converging-V progress rule (PDF p.3) */
function VProgressLine({ step, total }: { step: number; total: number }) {
  const pct = (step + 1) / total;
  const span = 1 - pct;
  return (
    <div
      role="progressbar"
      aria-valuenow={step + 1}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Step ${step + 1} of ${total}: ${STEPS[step]}`}
      className="mb-8"
    >
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em]">
        <span className="text-[#EBE0A0]">
          Step {step + 1} of {total} · {STEPS[step]}
        </span>
        <span className="text-[#C8C2B4] tabular-nums">
          {Math.round(pct * 100)}%
        </span>
      </div>
      <svg
        viewBox="0 0 400 22"
        className="h-5 w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 3 L200 19 L400 3"
          stroke="rgba(244,239,227,0.14)"
          strokeWidth="1.5"
        />
        <line
          x1={span * 200}
          y1={3 + span * 16}
          x2="200"
          y2="19"
          stroke="#C9A96B"
          strokeWidth="2.5"
        />
        <line
          x1={400 - span * 200}
          y1={3 + span * 16}
          x2="200"
          y2="19"
          stroke="#EBE0A0"
          strokeWidth="2.5"
        />
        <circle cx="200" cy="19" r={pct >= 1 ? 4 : 2.5} fill="#EBE0A0" />
      </svg>
    </div>
  );
}

export function JoinWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const { refreshEmails, notify } = useDemo();

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<DraftState>(DEFAULT_DRAFT);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<{
    code?: string;
    message: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Restore saved draft & apply ?role= pre-selection cleanly
  useEffect(() => {
    sceneStore.chapter = "join";
    sceneStore.joinProgress = 0.2;

    let loaded = { ...DEFAULT_DRAFT };
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DraftState>;
        loaded = { ...DEFAULT_DRAFT, ...parsed };
      }
    } catch {
      // ignore storage errors
    }

    const qRole = params.get("role");
    if (
      qRole === "professional" ||
      qRole === "student" ||
      qRole === "founder" ||
      qRole === "small_business"
    ) {
      if (loaded.role !== qRole) {
        loaded.role = qRole;
        loaded.skillsTags = [];
        if (qRole !== "professional") loaded.experienceRange = "";
      }
    }
    setDraft(loaded);
  }, [params]);

  useEffect(() => {
    sceneStore.joinProgress = (step + 1) / STEPS.length;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [draft, step]);

  const update = <K extends keyof DraftState>(key: K, value: DraftState[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      // Enforce immediate under-18 clearing when toggled back!
      if (key === "ageGroup" && value === "under_18") {
        next.phone = "";
        next.linkedinUrl = "";
        next.cityVisibleOnCard = false;
        next.marketingConsent = false;
      }
      if (key === "role" && value !== prev.role) {
        next.skillsTags = [];
        if (value !== "professional") next.experienceRange = "";
      }
      return next;
    });
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setFormError(null);
  };

  const toggleTag = (tag: string) => {
    setDraft((prev) => {
      const exists = prev.skillsTags.includes(tag);
      const next = exists
        ? prev.skillsTags.filter((t) => t !== tag)
        : prev.skillsTags.length < 6
          ? [...prev.skillsTags, tag]
          : prev.skillsTags;
      return { ...prev, skillsTags: next };
    });
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.skillsTags;
      return copy;
    });
  };

  const validateStep = (idx: number): boolean => {
    const errs: Record<string, string> = {};
    if (idx === 1) {
      if (draft.name.trim().length < 2)
        errs.name = "Please enter your full name (at least 2 characters).";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
        errs.email = "Please enter a valid email address.";
      if (draft.city.trim().length < 2) errs.city = "Please enter your city.";
      if (draft.country.trim().length < 2)
        errs.country = "Please enter your country.";
    } else if (idx === 2) {
      if (draft.skillsTags.length < 1)
        errs.skillsTags = "Select at least one focus area.";
      if (draft.skillsNote.trim().length < 6)
        errs.skillsNote =
          "Add one short line describing what you offer or seek.";
      if (draft.role === "professional" && !draft.experienceRange)
        errs.experienceRange = "Please select your years of experience.";
    } else if (idx === 3 && draft.ageGroup === "18_plus") {
      if (draft.linkedinUrl.trim()) {
        try {
          const u = new URL(draft.linkedinUrl.trim());
          if (
            u.protocol !== "https:" ||
            !(
              u.hostname === "linkedin.com" ||
              u.hostname.endsWith(".linkedin.com")
            )
          ) {
            errs.linkedinUrl = "Use a valid https://linkedin.com profile URL.";
          }
        } catch {
          errs.linkedinUrl = "Use a valid https://linkedin.com profile URL.";
        }
      }
      if (
        draft.phone.trim() &&
        !/^[+0-9()\s-]{7,20}$/.test(draft.phone.trim())
      ) {
        errs.phone = "Enter a valid phone number or leave it blank.";
      }
    } else if (idx === 4) {
      if (!draft.privacyConsent)
        errs.privacyConsent =
          "Please read and accept the privacy notice to continue.";
      if (!draft.botCheckPassed)
        errs.botCheckPassed = "Please complete the simulated verification check.";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step === 2 && draft.ageGroup === "under_18") {
      // Skip optional phone/LinkedIn step gracefully for under-18s (PDF p.4)
      setStep(4);
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleBack = () => {
    if (step === 4 && draft.ageGroup === "under_18") {
      setStep(2);
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const refCode = params.get("ref") ?? undefined;
      const result = await demoRepo.joinWaitlist({
        name: draft.name,
        email: draft.email,
        role: draft.role,
        city: draft.city,
        country: draft.country,
        cityVisibleOnCard:
          draft.ageGroup === "under_18" ? false : draft.cityVisibleOnCard,
        skillsTags: draft.skillsTags,
        skillsNote: draft.skillsNote,
        experienceRange:
          draft.role === "professional"
            ? (draft.experienceRange as ExperienceRange)
            : null,
        linkedinUrl: draft.ageGroup === "under_18" ? "" : draft.linkedinUrl,
        phone: draft.ageGroup === "under_18" ? "" : draft.phone,
        ageGroup: draft.ageGroup,
        privacyConsent: draft.privacyConsent,
        marketingConsent:
          draft.ageGroup === "under_18" ? false : draft.marketingConsent,
        referralCode: refCode,
        botCheckPassed: draft.botCheckPassed,
      });

      if (!result.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setFormError({ code: result.code, message: result.message });
        return;
      }

      await refreshEmails();
      sessionStorage.removeItem(DRAFT_KEY);
      notify("Simulated verification code placed in the Demo Inbox.");
      router.push(`/verify-email?email=${encodeURIComponent(result.challenge.email)}`);
    } catch (err) {
      setFormError({
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please retry.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "min-h-[48px] w-full rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/85 px-4 text-[16px] text-[#F4EFE3] placeholder:text-[#C8C2B4]/55 focus:border-[#C9A96B] focus:outline-none";

  const tags = SKILL_TAG_OPTIONS[draft.role];

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-2xl flex-col justify-center px-5 pt-28 pb-16 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>Chapter V · Founding Waitlist</Eyebrow>
        <StatusBadge tone="demo">Synthetic Demo · No Real Data</StatusBadge>
      </div>

      <h1
        className="text-[clamp(2.25rem,4.5vw,3.3rem)] font-normal leading-[1.06] text-[#F4EFE3]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {VEYRA_COPY.formTitle}
      </h1>
      <p className="mt-2 text-sm text-[#C8C2B4]">
        We never collect government IDs or bank details on the waitlist.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 rounded-[2px] border border-[#F4EFE3]/14 bg-[#0E1A20]/84 p-6 sm:p-8 backdrop-blur-[3px]"
      >
        <VProgressLine step={step} total={STEPS.length} />

        {formError && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-2 rounded-[2px] border border-[#E08E79]/45 bg-[#8F2F20]/22 p-4 text-sm text-[#F4EFE3]"
          >
            <div className="flex items-start gap-2.5">
              {formError.code === "offline" ? (
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-[#E08E79]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E08E79]" />
              )}
              <span>{formError.message}</span>
            </div>
            {formError.code === "duplicate_email" && (
              <div className="pl-6">
                <Link
                  href={`/my-card?email=${encodeURIComponent(draft.email)}`}
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EBE0A0] underline"
                >
                  Retrieve my existing card →
                </Link>
              </div>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* STEP 1 — ROLE & AGE GROUP */}
            {step === 0 && (
              <>
                <fieldset>
                  <legend className="text-sm font-medium text-[#F4EFE3]">
                    I am joining as a…
                  </legend>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {VEYRA_COPY.audiences.map((aud) => {
                      const active = draft.role === aud.id;
                      return (
                        <button
                          key={aud.id}
                          type="button"
                          onClick={() => update("role", aud.id)}
                          aria-pressed={active}
                          className={`min-h-[64px] rounded-[2px] border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? "border-[#C9A96B] bg-[#C9A96B]/16"
                              : "border-[#F4EFE3]/16 bg-[#13232B]/70 hover:border-[#F4EFE3]/35"
                          }`}
                        >
                          <span className="block text-sm font-semibold text-[#F4EFE3]">
                            {aud.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#C8C2B4]">
                            {aud.cardEdition}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="border-t border-[#F4EFE3]/10 pt-5">
                  <legend className="text-sm font-medium text-[#F4EFE3]">
                    Age group
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {(
                      [
                        { id: "18_plus", label: "18 or older" },
                        { id: "under_18", label: "Under 18" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update("ageGroup", opt.id)}
                        aria-pressed={draft.ageGroup === opt.id}
                        className={`min-h-[48px] rounded-[2px] border px-4 text-sm font-medium transition-colors cursor-pointer ${
                          draft.ageGroup === opt.id
                            ? "border-[#C9A96B] bg-[#C9A96B]/16 text-[#EBE0A0]"
                            : "border-[#F4EFE3]/16 bg-[#13232B]/70 text-[#C8C2B4] hover:border-[#F4EFE3]/35"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {draft.ageGroup === "under_18" && (
                    <div className="mt-3 flex items-start gap-2.5 rounded-[2px] border border-[#3B778C]/45 bg-[#1F4A5A]/28 p-3.5 text-xs leading-relaxed text-[#F4EFE3]/90">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8EC5B6]" />
                      <span>
                        Younger members can join today. We skip phone and LinkedIn collection, suppress behavioral tracking, show <strong>first name only</strong> on the public verify page, and hide city on the card front. Verifiable parental consent will be required before <strong>{VEYRA_COPY.parentalConsentDeadline}</strong>.
                      </span>
                    </div>
                  )}
                </fieldset>
              </>
            )}

            {/* STEP 2 — IDENTITY & LOCATION */}
            {step === 1 && (
              <div className="space-y-5 font-sans">
                <div>
                  <label htmlFor="full-name" className="block text-sm font-medium text-[#F4EFE3]">
                    Full name <span className="text-[#EBE0A0]">*</span>
                  </label>
                  <p className="mt-0.5 text-xs text-[#C8C2B4]">
                    Printed on your founding member card.
                  </p>
                  <input
                    id="full-name"
                    type="text"
                    autoComplete="name"
                    value={draft.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder="e.g., Dr. Arvind Kulkarni"
                    className={`mt-2 ${inputCls}`}
                    aria-invalid={Boolean(fieldErrors.name)}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#F4EFE3]">
                    Email address <span className="text-[#EBE0A0]">*</span>
                  </label>
                  <p className="mt-0.5 text-xs text-[#C8C2B4]">
                    In this prototype, use a synthetic email — codes stay inside the Demo Inbox.
                  </p>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={draft.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="name@demo.example"
                    className={`mt-2 ${inputCls}`}
                    aria-invalid={Boolean(fieldErrors.email)}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.email}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-[#F4EFE3]">
                      City <span className="text-[#EBE0A0]">*</span>
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={draft.city}
                      onChange={(e) => update("city", e.target.value)}
                      placeholder="e.g., Pune"
                      className={`mt-2 ${inputCls}`}
                      aria-invalid={Boolean(fieldErrors.city)}
                    />
                    {fieldErrors.city && (
                      <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.city}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="country" className="block text-sm font-medium text-[#F4EFE3]">
                      Country <span className="text-[#EBE0A0]">*</span>
                    </label>
                    <input
                      id="country"
                      type="text"
                      value={draft.country}
                      onChange={(e) => update("country", e.target.value)}
                      placeholder="India"
                      className={`mt-2 ${inputCls}`}
                      aria-invalid={Boolean(fieldErrors.country)}
                    />
                    {fieldErrors.country && (
                      <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.country}</p>
                    )}
                  </div>
                </div>

                {draft.ageGroup === "18_plus" && (
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-[#C8C2B4]">
                    <input
                      type="checkbox"
                      checked={draft.cityVisibleOnCard}
                      onChange={(e) => update("cityVisibleOnCard", e.target.checked)}
                      className="h-4 w-4 accent-[#C9A96B]"
                    />
                    <span>Show my city on the front of my card (never shown on public QR verify).</span>
                  </label>
                )}
              </div>
            )}

            {/* STEP 3 — SKILLS / HELP NEEDED & EXPERIENCE RANGE */}
            {step === 2 && (
              <div className="space-y-6 font-sans">
                <div>
                  <p className="text-sm font-medium text-[#F4EFE3]">
                    {draft.role === "professional"
                      ? "Skills & expertise you offer"
                      : "Help & perspective you are seeking"}{" "}
                    <span className="text-[#EBE0A0]">*</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#C8C2B4]">
                    Select 1 to 6 focus areas.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag) => {
                      const active = draft.skillsTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-[2px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? "border-[#C9A96B] bg-[#C9A96B]/20 text-[#EBE0A0]"
                              : "border-[#F4EFE3]/18 bg-[#13232B]/70 text-[#C8C2B4] hover:border-[#F4EFE3]/40"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.skillsTags && (
                    <p className="mt-2 text-xs text-[#E08E79]">{fieldErrors.skillsTags}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="skills-note" className="block text-sm font-medium text-[#F4EFE3]">
                    One short line <span className="text-[#EBE0A0]">*</span>
                  </label>
                  <input
                    id="skills-note"
                    type="text"
                    maxLength={200}
                    value={draft.skillsNote}
                    onChange={(e) => update("skillsNote", e.target.value)}
                    placeholder={
                      draft.role === "professional"
                        ? "e.g., Retired CFO open to advising early B2B founders."
                        : "e.g., Seeking pragmatic operations feedback as we scale."
                    }
                    className={`mt-2 ${inputCls}`}
                    aria-invalid={Boolean(fieldErrors.skillsNote)}
                  />
                  <div className="mt-1 flex justify-between text-xs">
                    <span className="text-[#E08E79]">{fieldErrors.skillsNote ?? ""}</span>
                    <span className="text-[#C8C2B4] tabular-nums">
                      {draft.skillsNote.length}/200
                    </span>
                  </div>
                </div>

                {draft.role === "professional" && (
                  <fieldset>
                    <legend className="text-sm font-medium text-[#F4EFE3]">
                      Years of experience <span className="text-[#EBE0A0]">*</span>
                    </legend>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {EXPERIENCE_RANGES.map((rng) => (
                        <button
                          key={rng}
                          type="button"
                          onClick={() => update("experienceRange", rng)}
                          aria-pressed={draft.experienceRange === rng}
                          className={`min-h-[46px] rounded-[2px] border text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                            draft.experienceRange === rng
                              ? "border-[#C9A96B] bg-[#C9A96B]/20 text-[#EBE0A0]"
                              : "border-[#F4EFE3]/18 bg-[#13232B]/70 text-[#C8C2B4] hover:border-[#F4EFE3]/38"
                          }`}
                        >
                          {rng} yrs
                        </button>
                      ))}
                    </div>
                    {fieldErrors.experienceRange && (
                      <p className="mt-2 text-xs text-[#E08E79]">
                        {fieldErrors.experienceRange}
                      </p>
                    )}
                  </fieldset>
                )}
              </div>
            )}

            {/* STEP 4 — OPTIONAL CONTACT (18+ ONLY) */}
            {step === 3 && (
              <div className="space-y-5 font-sans">
                <p className="text-sm text-[#C8C2B4]">
                  Both fields below are optional. Leave them blank if you prefer email-only contact.
                </p>
                <div>
                  <label htmlFor="linkedin" className="block text-sm font-medium text-[#F4EFE3]">
                    LinkedIn profile <span className="text-[#C8C2B4] font-normal">(optional)</span>
                  </label>
                  <input
                    id="linkedin"
                    type="url"
                    value={draft.linkedinUrl}
                    onChange={(e) => update("linkedinUrl", e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-profile"
                    className={`mt-2 ${inputCls}`}
                    aria-invalid={Boolean(fieldErrors.linkedinUrl)}
                  />
                  {fieldErrors.linkedinUrl && (
                    <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.linkedinUrl}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-[#F4EFE3]">
                    Phone number <span className="text-[#C8C2B4] font-normal">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={draft.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="+91 98000 00000"
                    className={`mt-2 ${inputCls}`}
                    aria-invalid={Boolean(fieldErrors.phone)}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1.5 text-xs text-[#E08E79]">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 5 — REVIEW & SEPARATED CONSENTS */}
            {step === 4 && (
              <div className="space-y-5 font-sans">
                <div className="rounded-[2px] border border-[#F4EFE3]/12 bg-[#13232B]/70 p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-medium text-[#F4EFE3]">{draft.name}</span>
                    <span className="text-xs uppercase tracking-[0.14em] text-[#EBE0A0]">
                      {draft.role.replace("_", " ")} · {draft.ageGroup === "under_18" ? "Under 18" : "18+"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#C8C2B4]">
                    {draft.email} · {draft.city}, {draft.country}
                  </p>
                  <p className="mt-2 text-xs text-[#F4EFE3]/85">{draft.skillsNote}</p>
                </div>

                {/* Required Privacy Notice Consent (unchecked by default) */}
                <div>
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-[#F4EFE3]">
                    <input
                      id="privacy-consent"
                      type="checkbox"
                      checked={draft.privacyConsent}
                      onChange={(e) => update("privacyConsent", e.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#C9A96B]"
                    />
                    <span>
                      I have read and agree to the{" "}
                      <Link href="/privacy" className="text-[#EBE0A0] underline">
                        VEYRA Privacy Notice (Draft)
                      </Link>
                      . <span className="text-[#EBE0A0]">*</span>
                    </span>
                  </label>
                  {fieldErrors.privacyConsent && (
                    <p className="mt-1 pl-7 text-xs text-[#E08E79]">
                      {fieldErrors.privacyConsent}
                    </p>
                  )}
                </div>

                {/* Optional Marketing Updates Consent (separate, unchecked, suppressed under 18) */}
                {draft.ageGroup === "18_plus" ? (
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-[#C8C2B4]">
                    <input
                      id="marketing-consent"
                      type="checkbox"
                      checked={draft.marketingConsent}
                      onChange={(e) => update("marketingConsent", e.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#C9A96B]"
                    />
                    <span>
                      Send me optional launch updates and stories from VEYRA. (Separate from waitlist registration; unsubscribe anytime.)
                    </span>
                  </label>
                ) : (
                  <p className="text-xs text-[#C8C2B4]">
                    Optional marketing updates are disabled by default for under-18 accounts.
                  </p>
                )}

                {/* Simulated bot protection gate */}
                <div className="border-t border-[#F4EFE3]/10 pt-4">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[2px] border border-[#3B778C]/40 bg-[#1F4A5A]/22 px-4 py-2 text-xs text-[#F4EFE3]">
                    <input
                      id="bot-check"
                      type="checkbox"
                      checked={draft.botCheckPassed}
                      onChange={(e) => update("botCheckPassed", e.target.checked)}
                      className="h-4 w-4 accent-[#C9A96B]"
                    />
                    <span>
                      Human verification check (simulated bot protection — Turnstile ready for production).
                    </span>
                  </label>
                  {fieldErrors.botCheckPassed && (
                    <p className="mt-1 text-xs text-[#E08E79]">
                      {fieldErrors.botCheckPassed}
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#F4EFE3]/12 pt-6">
          {step === 0 ? (
            <Button href="/" variant="ghost" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back home
            </Button>
          ) : (
            <Button variant="ghost" size="md" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
          )}

          {step < STEPS.length - 1 ? (
            <Button size="md" onClick={handleNext}>
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="submit" size="lg" loading={submitting}>
              {VEYRA_COPY.formSubmit}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
