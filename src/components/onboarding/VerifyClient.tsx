"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Mail, RefreshCw, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { demoRepo } from "@/lib/repo/demo-repo";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import {
  getPendingChallengeAction,
  resendOtpAction,
  verifyOtpAction,
} from "@/app/actions/waitlist";
import { sceneStore } from "@/scene/scene-store";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { Button, Eyebrow, StatusBadge, EmptyState } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

export function VerifyClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { setInboxOpen, refreshEmails, notify } = useDemo();

  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [lastSentAt, setLastSentAt] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [resending, setResending] = useState(false);

  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    sceneStore.chapter = "verify";
    const paramEmail = params.get("email") ?? "";
    void (async () => {
      const ch = IS_DEMO_MODE
        ? await demoRepo.getPendingChallenge(paramEmail)
        : await getPendingChallengeAction(paramEmail);
      if (ch) {
        setEmail(ch.email);
        setDemoCode(IS_DEMO_MODE ? ch.code : null);
        setExpiresAt(ch.expiresAt);
        setLastSentAt(ch.lastSentAt);
      } else {
        setEmail(paramEmail);
      }
      setLoading(false);
    })();
  }, [params]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remainingExpirySec = expiresAt
    ? Math.max(0, Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000))
    : 0;
  const expired = Boolean(expiresAt) && remainingExpirySec <= 0;

  const resendCooldownSec = lastSentAt
    ? Math.max(0, Math.ceil((20_000 - (nowMs - new Date(lastSentAt).getTime())) / 1000))
    : 0;

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const triggerShake = () => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 380);
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[idx] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split("");
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((c, i) => {
          if (i < 6) next[i] = c;
        });
        return next;
      });
      inputsRef.current[Math.min(5, chars.length)]?.focus();
      setError(null);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[idx] = cleaned;
      return next;
    });
    setError(null);
    if (idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 5) {
      e.preventDefault();
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length > 0) {
      e.preventDefault();
      const arr = ["", "", "", "", "", ""];
      text.split("").forEach((c, i) => {
        arr[i] = c;
      });
      setDigits(arr);
      inputsRef.current[Math.min(5, text.length - 1)]?.focus();
      setError(null);
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits.");
      triggerShake();
      return;
    }
    setVerifying(true);
    setError(null);
    try {
      const res = IS_DEMO_MODE
        ? await demoRepo.verifyOtp(email, code)
        : await verifyOtpAction(email, code);
      if (!res.ok) {
        setError(res.message);
        triggerShake();
        return;
      }
      if (IS_DEMO_MODE) await refreshEmails();
      setVerifiedSuccess(true);
      notify("Email verified. Preparing your founding member card…");
      window.setTimeout(() => {
        router.push("/reveal");
      }, 650);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    try {
      const res = IS_DEMO_MODE
        ? await demoRepo.resendOtp(email)
        : await resendOtpAction(email);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDemoCode(IS_DEMO_MODE ? res.demoCode : null);
      setExpiresAt(res.expiresAt);
      setLastSentAt(res.lastSentAt);
      setDigits(["", "", "", "", "", ""]);
      if (IS_DEMO_MODE) await refreshEmails();
      notify(
        IS_DEMO_MODE
          ? "Fresh simulated verification code sent to Demo Inbox."
          : "A fresh verification code has been sent to your email."
      );
      inputsRef.current[0]?.focus();
    } finally {
      setResending(false);
    }
  };

  const handleSimulateExpiry = async () => {
    await demoRepo.expireOtpForDemo(email);
    setExpiresAt(new Date(Date.now() - 1000).toISOString());
    setNowMs(Date.now());
  };

  if (loading) {
    return (
      <div className="flex min-h-[80svh] items-center justify-center px-6 pt-24 text-sm text-[#C8C2B4]">
        Checking verification session…
      </div>
    );
  }

  if (!expiresAt && !verifiedSuccess) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-32 pb-20">
        <EmptyState
          title="No pending verification found"
          description={
            IS_DEMO_MODE
              ? "Start the founding waitlist form to receive a simulated 6-digit verification code in the Demo Inbox."
              : "Start the founding waitlist form to receive a 6-digit verification code by email."
          }
          action={<Button href="/join">Join the waitlist</Button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-lg flex-col justify-center px-5 pt-28 pb-16 sm:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>Chapter VI · Verification</Eyebrow>
        {IS_DEMO_MODE && <StatusBadge tone="demo">Simulated OTP Mode</StatusBadge>}
      </div>

      <GlassSurface preset="teal-strong" radius={28} bevelDepth={20} refractScale={24} aberration={2} className="p-6 sm:p-8">
        {verifiedSuccess ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#8EC5B6]" />
            <h1
              className="mt-4 text-3xl text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Verified. Unveiling your card…
            </h1>
          </div>
        ) : (
          <>
            <h1
              className="text-[clamp(2rem,4vw,2.75rem)] font-normal leading-[1.08] text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Enter your 6-digit code.
            </h1>
            <p className="mt-2 text-sm text-[#D2CCBE]">
              {IS_DEMO_MODE ? "Simulated code generated for " : "We sent a 6-digit verification code to "}
              <span className="text-[#F4EFE3]">{email}</span>. Codes expire in 10 minutes.
            </p>

            {/* Simulated Demo Inbox code helper */}
            {IS_DEMO_MODE && demoCode && (
              <div className="mt-5 rounded-2xl border border-[#C9A96B]/38 bg-[#C9A96B]/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EBE0A0]">
                    Simulated Demo Code Preview
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#EBE0A0] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {expired ? "Expired" : fmtTime(remainingExpirySec)}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-xs text-[#F4EFE3]/88">
                  Subject: <strong>Your VEYRA code</strong> — Your code is{" "}
                  <strong className="tracking-[0.2em] text-[#EBE0A0]">{demoCode}</strong>. It expires in 10 minutes.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDigits(demoCode.split(""));
                      setError(null);
                    }}
                    className="min-h-[40px] rounded-full border border-[#C9A96B]/50 bg-[#0E1A20]/70 px-4 text-xs font-semibold text-[#EBE0A0] hover:border-[#EBE0A0] cursor-pointer"
                  >
                    Fill demo code
                  </button>
                  <button
                    type="button"
                    onClick={() => setInboxOpen(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#F4EFE3]/20 px-4 text-xs text-[#F4EFE3] hover:border-[#C9A96B] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" /> Open Demo Inbox
                  </button>
                  {!expired && (
                    <button
                      type="button"
                      onClick={() => void handleSimulateExpiry()}
                      className="min-h-[40px] rounded-full px-3 text-xs text-[#D2CCBE] underline hover:text-[#EBE0A0] cursor-pointer"
                    >
                      Test expired state
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleVerify} className="mt-6">
              <div
                onPaste={handlePaste}
                className={`grid grid-cols-6 gap-2 sm:gap-3 transition-transform duration-200 ${
                  shaking ? "translate-x-[-5px]" : "translate-x-0"
                }`}
              >
                {digits.map((d, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete={idx === 0 ? "one-time-code" : "off"}
                    aria-label={`Digit ${idx + 1} of 6`}
                    value={d}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="h-[56px] sm:h-[64px] w-full rounded-[16px] border border-[#F4EFE3]/24 bg-[#0B171D]/78 text-center font-sans text-2xl font-medium text-[#F4EFE3] tabular-nums focus:border-[#C9A96B] focus:outline-none focus:shadow-[0_0_0_3px_rgba(235,224,160,0.18)] transition-all"
                  />
                ))}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-2xl border border-[#E89A86]/45 bg-[#8F2F20]/22 p-3.5 text-sm text-[#F4EFE3]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E89A86]" />
                  <span>{error}</span>
                </div>
              )}

              {expired && !error && (
                <p role="alert" className="mt-4 text-sm text-[#E89A86]">
                  This code has expired. Please request a fresh code below.
                </p>
              )}

              <div className="mt-6">
                <Button type="submit" size="lg" loading={verifying} className="w-full" magnetic>
                  Verify &amp; reveal my card
                </Button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4EFE3]/12 pt-5 text-xs">
              <Link
                href="/join"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[#D2CCBE] hover:text-[#EBE0A0]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit email
              </Link>
              <button
                type="button"
                disabled={resendCooldownSec > 0 && !expired}
                onClick={() => void handleResend()}
                className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#EBE0A0] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
                {resendCooldownSec > 0 && !expired
                  ? `Resend code in ${resendCooldownSec}s`
                  : "Resend code"}
              </button>
            </div>
          </>
        )}
      </GlassSurface>
    </div>
  );
}
