import React from "react";
import Link from "next/link";
import { VEYRA_COPY } from "@/design/tokens";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import { Button, Eyebrow } from "@/components/ui/primitives";

export default function PrivacyNoticePage() {
  return (
    <div className="min-h-[100dvh] bg-[#0E1A20] px-5 pt-28 pb-20 sm:px-8">
      <article className="mx-auto max-w-[760px] rounded-[28px] border border-[#C9A96B]/28 bg-[#FAF7F0] p-7 sm:p-12 text-[#0E1A20] shadow-[0_32px_80px_-28px_rgba(3,9,12,0.7)]">
        <div className="mb-6 rounded-2xl border border-[#6E5420]/25 bg-[#EBE0A0]/45 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E5420]">
          {VEYRA_COPY.privacyDraftBanner}
        </div>

        <Eyebrow tone="teal">Privacy Notice · Version 2026-12-26-draft-v1</Eyebrow>
        <h1
          className="mt-3 text-[clamp(2.2rem,4vw,3.1rem)] font-medium leading-[1.08] text-[#0E1A20]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Plain-language privacy on the VEYRA waitlist.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#14333F]">
          {IS_DEMO_MODE
            ? "This founder prototype operates solely in local synthetic demonstration mode inside your browser. No real personal data is transmitted, stored on remote servers, or emailed."
            : "This notice explains how VEYRA collects, uses, protects, and deletes information submitted to the founding waitlist."}
        </p>

        <div className="mt-8 space-y-8 font-sans text-[15px] leading-[1.68] text-[#14333F]">
          <section>
            <h2
              className="text-2xl font-medium text-[#0E1A20]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              1. What we collect (at launch)
            </h2>
            <p className="mt-2">
              Name, verified email address, role (professional, student, founder, or small business), city and country, focus tags and one short line, age group (under 18 or 18+), years of experience (professionals only), and optional LinkedIn or phone number for adults only.
            </p>
            <p className="mt-2 font-medium text-[#0E1A20]">
              We never collect government IDs or bank account details on the waitlist.
            </p>
          </section>

          <section>
            <h2
              className="text-2xl font-medium text-[#0E1A20]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              2. Why we collect it
            </h2>
            <p className="mt-2">
              To issue your numbered digital founding member card, verify your email address, plan regional launch cohorts, and (only if you opt in separately) send launch updates. Waitlist membership does not constitute verified professional credentials.
            </p>
          </section>

          <section>
            <h2
              className="text-2xl font-medium text-[#0E1A20]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              3. Safety for younger members (under 18)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>We save your age group to enforce stricter defaults automatically.</li>
              <li>We do <strong>not</strong> collect phone numbers or LinkedIn profiles from under-18s.</li>
              <li>The public QR verification page displays <strong>first name only</strong>, role, member number and status.</li>
              <li>We disable optional marketing updates and prohibit targeted ads or behavioural tracking for under-18 members.</li>
              <li>
                India’s verifiable parental-consent rule for under-18s is scheduled to apply from{" "}
                <strong>{VEYRA_COPY.parentalConsentDeadline}</strong>. Before then, VEYRA will need verifiable parental consent for all under-18 accounts (including existing waitlist members) or delete their data.
              </li>
              <li>When the marketplace launches, there will be no unsupervised private contact between adults and under-18s.</li>
            </ul>
          </section>

          <section>
            <h2
              className="text-2xl font-medium text-[#0E1A20]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              4. Retention, corrections, withdrawal &amp; deletion
            </h2>
            <p className="mt-2">
              Waitlist records are kept only for launch planning and membership card verification until you withdraw or VEYRA completes legal retention review. You can correct your details, unsubscribe from marketing emails, or permanently delete your data and invalidate your QR link at any time from <Link href="/my-card" className="font-semibold text-[#1F4A5A] underline">My Card</Link>.
            </p>
          </section>

          <section>
            <h2
              className="text-2xl font-medium text-[#0E1A20]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              5. Contact
            </h2>
            <p className="mt-2">
              For privacy enquiries, please contact{" "}
              <a
                href="mailto:hello.veyra.org@gmail.com"
                className="font-semibold text-[#1F4A5A] underline underline-offset-4 hover:text-[#0E1A20]"
              >
                hello.veyra.org@gmail.com
              </a>
              . This draft notice remains pending founder and independent legal review; counsel should verify it across India and any additional target jurisdictions before collecting real user data.
            </p>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-[#1F4A5A]/20 pt-6">
          <Button href="/my-card" variant="teal" size="sm">
            Manage or delete my data
          </Button>
          <Button
            href="/join"
            size="sm"
          >
            Return to waitlist
          </Button>
        </div>
      </article>
    </div>
  );
}
