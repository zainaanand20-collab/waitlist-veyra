"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Ban, HelpCircle, ShieldAlert } from "lucide-react";
import { ROLE_LABELS, type PublicVerifyView } from "@/lib/domain/types";
import { VEYRA_COPY } from "@/design/tokens";
import { demoRepo } from "@/lib/repo/demo-repo";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import { getPublicVerifyAction } from "@/app/actions/waitlist";
import { sceneStore } from "@/scene/scene-store";
import { BrandLogo } from "@/design/brand-logo";
import { Button, Eyebrow, LoadingState, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

export function VerifyPublicClient({ token }: { token: string }) {
  const { storeTick } = useDemo();
  const [view, setView] = useState<PublicVerifyView | null>(null);

  useEffect(() => {
    sceneStore.chapter = "verify";
    void (async () => {
      const res = IS_DEMO_MODE
        ? await demoRepo.getPublicVerify(token)
        : await getPublicVerifyAction(token);
      setView(res);
    })();
  }, [token, storeTick]);

  if (!view) {
    return (
      <div className="pt-32">
        <LoadingState label="Checking verification token…" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-xl flex-col justify-center px-5 pt-28 pb-20 sm:px-8">
      <div className="veyra-glass-shell veyra-lg-vessel rounded-[30px] p-7 sm:p-10">
        <span className="veyra-lg-prism-rim" aria-hidden="true" />
        <span className="veyra-lg-top-lip" aria-hidden="true" />
        <div className="relative z-10">
        <div className="flex items-center justify-between gap-4 border-b border-[#F4EFE3]/12 pb-6">
          <BrandLogo height={20} />
          <StatusBadge tone="demo">Public Check</StatusBadge>
        </div>

        {view.state === "valid" && (
          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-[#8EC5B6]">
              <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              <Eyebrow tone="ivory">Valid Waitlist Membership</Eyebrow>
            </div>
            <h1
              className="mt-4 text-4xl font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {view.displayName}
            </h1>
            {view.isUnder18Redacted && (
              <p className="mt-1 text-xs text-[#D2CCBE]">
                Only the member’s first name is displayed to protect younger members.
              </p>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-b border-[#F4EFE3]/12 py-5 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-[#C8C2B4]">
                  Role
                </dt>
                <dd className="mt-1 font-medium text-[#F4EFE3]">
                  {view.role ? ROLE_LABELS[view.role] : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-[#C8C2B4]">
                  Member Number
                </dt>
                <dd className="mt-1 font-sans font-medium text-[#EBE0A0] tabular-nums">
                  {view.memberNo}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] uppercase tracking-[0.16em] text-[#C8C2B4]">
                  Status
                </dt>
                <dd className="mt-1.5">
                  <StatusBadge tone="active">Active</StatusBadge>
                </dd>
              </div>
            </dl>
          </div>
        )}

        {view.state === "revoked" && (
          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-[#E08E79]">
              <Ban className="h-6 w-6 shrink-0" aria-hidden="true" />
              <Eyebrow tone="ivory">Membership Revoked</Eyebrow>
            </div>
            <h1
              className="mt-4 text-3xl font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {view.displayName}
            </h1>
            <p className="mt-3 text-sm text-[#C8C2B4]">
              This founding membership card ({view.memberNo}) has been revoked and is no longer active.
            </p>
            <div className="mt-4">
              <StatusBadge tone="revoked">Revoked</StatusBadge>
            </div>
          </div>
        )}

        {view.state === "invalid" && (
          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-[#EBE0A0]">
              <HelpCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
              <Eyebrow tone="gold">Invalid Verification Link</Eyebrow>
            </div>
            <h1
              className="mt-4 text-3xl font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              We couldn’t verify this link.
            </h1>
            <p className="mt-3 text-sm text-[#C8C2B4]">
              The verification link may be mistyped, expired, or removed at the member’s request. Public verification uses random opaque tokens, never sequential member numbers.
            </p>
          </div>
        )}

        {/* Mandatory credential disclaimer (PDF p.2) */}
        <div className="mt-7 flex items-start gap-2.5 rounded-2xl border border-[#3B778C]/40 bg-[#1F4A5A]/26 p-4 text-xs leading-relaxed text-[#F4EFE3]/92">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#EBE0A0]" aria-hidden="true" />
          <p>{VEYRA_COPY.verifyDisclaimer}</p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button href="/" variant="ghost" size="sm">
            Return to VEYRA
          </Button>
          <Button href="/join" size="sm" magnetic>
            Claim your founding card
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}
