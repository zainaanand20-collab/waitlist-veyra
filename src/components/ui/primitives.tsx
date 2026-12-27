"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { X, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MOTION_EASE } from "@/lib/motion/tokens";
import { MagneticButton } from "@/components/glass/MagneticButton";

type ButtonVariant = "primary" | "ghost" | "teal" | "danger" | "subtle" | "ivory";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  href?: string;
  /** Enables restrained magnetic cursor pull (primary hero/header CTAs only) */
  magnetic?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "veyra-cta-gold font-semibold",
  ghost:
    "veyra-lg-control text-[#F4EFE3] hover:border-[#C9A96B]/60 hover:text-[#EBE0A0] hover:bg-[#133443]/62 active:scale-[0.972] transition-all duration-200",
  teal:
    "border border-[#3B778C]/65 bg-gradient-to-b from-[#255769] to-[#1A3F4D] text-[#F4EFE3] shadow-[inset_0_1px_0_rgba(244,239,227,0.22)] hover:brightness-110 active:scale-[0.975] transition-all duration-200",
  danger:
    "border border-[#E89A86]/50 bg-[#8F2F20]/30 text-[#F4EFE3] backdrop-blur-md hover:bg-[#8F2F20]/55 active:scale-[0.975] transition-all duration-200",
  subtle:
    "text-[#D2CCBE] hover:text-[#EBE0A0] transition-colors bg-transparent",
  ivory:
    "veyra-glass-adaptive-ivory text-[#0E1A20] hover:bg-[#FAF7F0] hover:border-[#1F4A5A]/35 active:scale-[0.975] transition-all duration-200",
};

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "min-h-[44px] px-4 text-xs tracking-[0.06em]",
  md: "min-h-[48px] px-6 text-sm tracking-[0.02em]",
  lg: "min-h-[54px] px-8 text-[15px] tracking-[0.02em]",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  href,
  magnetic = false,
  className = "",
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  const el = href ? (
    <Link href={href} className={cls} aria-label={rest["aria-label"]}>
      {children}
    </Link>
  ) : (
    <button
      type={type}
      disabled={disabled || loading}
      className={cls}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );

  if (magnetic && !disabled) {
    return <MagneticButton maxPull={7}>{el}</MagneticButton>;
  }
  return el;
}

export function Eyebrow({
  children,
  tone = "gold",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "gold" | "ivory" | "teal";
  className?: string;
}) {
  const color =
    tone === "gold"
      ? "text-[#EBE0A0]"
      : tone === "teal"
        ? "text-[#1F4A5A]"
        : "text-[#D2CCBE]";
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${color} ${className}`}
      style={{ fontFamily: "var(--font-ui)" }}
    >
      {children}
    </p>
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: "active" | "pending" | "revoked" | "demo" | "neutral";
  children: React.ReactNode;
}) {
  const map = {
    active: "border-[#8EC5B6]/45 bg-[#1F4A5A]/50 text-[#8EC5B6]",
    pending: "border-[#C9A96B]/45 bg-[#C9A96B]/14 text-[#EBE0A0]",
    revoked: "border-[#E89A86]/45 bg-[#8F2F20]/30 text-[#F4BCAE]",
    demo: "border-[#C9A96B]/38 bg-[#C9A96B]/12 text-[#EBE0A0]",
    neutral: "border-[#F4EFE3]/20 bg-[#F4EFE3]/8 text-[#D2CCBE]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm ${map[tone]}`}
    >
      {children}
    </span>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prevFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 bg-[#060D11]/76 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.28, ease: MOTION_EASE.standard }}
            className={`veyra-glass-shell veyra-lg-modal relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-[28px] p-6 sm:p-8 ${maxWidth}`}
          >
            <span className="veyra-lg-prism-rim" aria-hidden="true" />
            <span className="veyra-lg-top-lip" aria-hidden="true" />
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-4 border-b border-[#F4EFE3]/12 pb-4">
                <div>
                  <h2
                    className="text-2xl font-medium text-[#F4EFE3]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-1 text-sm text-[#D2CCBE]">{subtitle}</p>
                  )}
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F4EFE3]/18 text-[#D2CCBE] hover:border-[#C9A96B] hover:text-[#EBE0A0] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5">{children}</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="veyra-glass-shell veyra-lg-vessel rounded-[28px] p-8 sm:p-12 text-center">
      <span className="veyra-lg-prism-rim" aria-hidden="true" />
      <span className="veyra-lg-top-lip" aria-hidden="true" />
      <div className="relative z-10">
        <h3
          className="text-2xl text-[#F4EFE3]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#D2CCBE]">{description}</p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-[160px] flex-col items-center justify-center gap-3 text-sm text-[#D2CCBE]"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#C9A96B]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
