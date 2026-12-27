"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "ghost" | "teal" | "danger" | "subtle";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  href?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "veyra-cta-gold font-semibold",
  ghost:
    "border border-[#F4EFE3]/25 bg-[#0E1A20]/35 text-[#F4EFE3] hover:border-[#C9A96B] hover:text-[#EBE0A0] transition-colors",
  teal:
    "border border-[#3B778C]/60 bg-[#1F4A5A] text-[#F4EFE3] hover:bg-[#275A6D] transition-colors",
  danger:
    "border border-[#E08E79]/55 bg-[#8F2F20]/30 text-[#F4EFE3] hover:bg-[#8F2F20]/55 transition-colors",
  subtle:
    "text-[#C8C2B4] hover:text-[#EBE0A0] transition-colors bg-transparent",
};

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "min-h-[44px] px-4 text-xs tracking-[0.12em] uppercase",
  md: "min-h-[48px] px-6 text-sm tracking-[0.06em]",
  lg: "min-h-[54px] px-8 text-[15px] tracking-[0.06em]",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  href,
  className = "",
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-[2px] font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  }

  return (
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
        : "text-[#C8C2B4]";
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
    active: "border-[#8EC5B6]/40 bg-[#1F4A5A]/45 text-[#8EC5B6]",
    pending: "border-[#C9A96B]/45 bg-[#C9A96B]/14 text-[#EBE0A0]",
    revoked: "border-[#E08E79]/45 bg-[#8F2F20]/25 text-[#F2B5A6]",
    demo: "border-[#C9A96B]/35 bg-[#C9A96B]/10 text-[#EBE0A0]",
    neutral: "border-[#F4EFE3]/20 bg-[#F4EFE3]/6 text-[#C8C2B4]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${map[tone]}`}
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
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="absolute inset-0 bg-[#091116]/82"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-[2px] border border-[#C9A96B]/30 bg-[#13232B] p-6 sm:p-8 shadow-2xl ${maxWidth}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F4EFE3]/12 pb-4">
          <div>
            <h2
              className="text-2xl font-medium text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-[#C8C2B4]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[#F4EFE3]/15 text-[#C8C2B4] hover:border-[#C9A96B] hover:text-[#EBE0A0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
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
    <div className="rounded-[2px] border border-[#F4EFE3]/14 bg-[#13232B]/70 p-8 sm:p-12 text-center">
      <h3
        className="text-2xl text-[#F4EFE3]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#C8C2B4]">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-[160px] flex-col items-center justify-center gap-3 text-sm text-[#C8C2B4]"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#C9A96B]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
