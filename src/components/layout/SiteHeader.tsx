"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, WifiOff, Mail } from "lucide-react";
import { BrandLogo } from "@/design/brand-logo";
import { VEYRA_COPY } from "@/design/tokens";
import { Button } from "@/components/ui/primitives";
import { useDemo } from "./DemoProvider";

const NAV_LINKS = [
  { href: "/#convergence", label: "Vision" },
  { href: "/#people", label: "People" },
  { href: "/#card-studio", label: "Card" },
  { href: "/my-card", label: "My Card" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { offline, emails, setInboxOpen } = useDemo();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const showJoinCta = pathname !== "/join" && pathname !== "/verify-email";

  return (
    <>
      {offline && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 z-[55] flex items-center justify-center gap-2 bg-[#8F2F20] px-4 py-2 text-xs font-medium text-[#F4EFE3]"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            You are offline. Changes are saved locally in draft mode and will retry once connected.
          </span>
        </div>
      )}

      <header
        className={`fixed left-0 right-0 z-40 transition-colors duration-300 ${
          offline ? "top-8" : "top-0"
        } ${
          scrolled || menuOpen || pathname === "/privacy"
            ? "bg-[#0E1A20]/97 backdrop-blur-md border-b border-[#F4EFE3]/12"
            : "bg-gradient-to-b from-[#091116]/85 to-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            aria-label="VEYRA home"
            className="inline-flex min-h-[44px] items-center shrink-0"
          >
            <BrandLogo height={20} />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href !== "/" &&
                !link.href.startsWith("/#") &&
                pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex min-h-[44px] items-center text-[12px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? "text-[#EBE0A0]"
                      : "text-[#C8C2B4] hover:text-[#F4EFE3]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {emails.length > 0 && (
              <button
                type="button"
                onClick={() => setInboxOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#C9A96B]/40 bg-[#C9A96B]/10 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EBE0A0] hover:bg-[#C9A96B]/20 cursor-pointer"
                aria-label={`Open simulated demo inbox (${emails.length} messages)`}
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Inbox</span>
                <span className="tabular-nums">({emails.length})</span>
              </button>
            )}

            {showJoinCta && (
              <Button
                href="/join"
                size="sm"
                aria-label={VEYRA_COPY.primaryCta}
                className="px-3.5 sm:px-5"
              >
                <span className="hidden sm:inline">{VEYRA_COPY.primaryCta}</span>
                <span className="sm:hidden">Claim card</span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#F4EFE3]/20 text-[#F4EFE3] lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#F4EFE3]/12 bg-[#0E1A20] px-5 py-4 lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#F4EFE3]/10">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center text-sm uppercase tracking-[0.16em] text-[#F4EFE3] hover:text-[#EBE0A0]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/privacy"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center text-sm uppercase tracking-[0.16em] text-[#C8C2B4] hover:text-[#EBE0A0]"
              >
                Privacy Notice
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
