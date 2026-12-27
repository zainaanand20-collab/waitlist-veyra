"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, WifiOff, Mail } from "lucide-react";
import { BrandLogo } from "@/design/brand-logo";
import { VEYRA_COPY } from "@/design/tokens";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion/tokens";
import { GlassSurface } from "@/components/glass/GlassSurface";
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
  const [surface, setSurface] = useState<"dark" | "ivory">("dark");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 44);
      const j = document.getElementById("journey");
      if (j && pathname === "/") {
        const r = j.getBoundingClientRect();
        const inIvory = r.top < 140 && r.bottom > 85;
        setSurface((prev) => (prev === (inIvory ? "ivory" : "dark") ? prev : inIvory ? "ivory" : "dark"));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    if (pathname !== "/") {
      setSurface("dark");
    }
  }, [pathname]);

  useEffect(() => {
    const onSurface = (e: Event) => {
      const custom = e as CustomEvent<"dark" | "ivory">;
      if (custom.detail === "ivory" || custom.detail === "dark") {
        setSurface(custom.detail);
      }
    };
    window.addEventListener("veyra:surface-change", onSurface);
    return () => window.removeEventListener("veyra:surface-change", onSurface);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isIvory = surface === "ivory" && pathname === "/";
  const showJoinCta = pathname !== "/join" && pathname !== "/verify-email";

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-[#C9A96B] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#0E1A20]"
      >
        Skip to main content
      </a>

      {offline && (
        <div
          role="alert"
          className="fixed top-2 left-1/2 z-[60] flex max-w-[94vw] -translate-x-1/2 items-center gap-2 rounded-full border border-[#E89A86]/45 bg-[#8F2F20]/92 px-4 py-1.5 text-xs font-medium text-[#F4EFE3] backdrop-blur-md shadow-xl"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            You are offline — changes stay saved locally in draft mode.
          </span>
        </div>
      )}

      <header
        data-surface={isIvory ? "ivory" : "dark"}
        data-scrolled={scrolled ? "true" : "false"}
        className={`fixed left-0 right-0 z-40 px-3 sm:px-6 lg:px-8 transition-all duration-500 ${
          offline ? "top-12" : scrolled ? "top-2.5 sm:top-3" : "top-3 sm:top-4"
        }`}
      >
        <div className="mx-auto max-w-[1320px]">
          <GlassSurface
            preset={isIvory ? "ivory" : "teal-strong"}
            radius={999}
            bevelDepth={16}
            refractScale={scrolled ? 22 : 16}
            aberration={1.8}
            lightweight={pathname.startsWith("/admin")}
            className="transition-all duration-150"
          >
            <div
              className={`flex items-center justify-between gap-3 px-4 sm:px-6 transition-all duration-300 ${
                scrolled ? "h-[54px] sm:h-[58px]" : "h-[60px] sm:h-[66px]"
              }`}
            >
              <Link
                href="/"
                aria-label="VEYRA home"
                className="inline-flex min-h-[44px] items-center shrink-0 pl-1"
              >
                <BrandLogo height={scrolled ? 18 : 20} tone={isIvory ? "light" : "dark"} />
              </Link>

              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-1"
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
                      className={`relative inline-flex min-h-[40px] items-center rounded-full px-4 text-[12px] font-semibold uppercase tracking-[0.14em] ${
                        active
                          ? isIvory
                            ? "text-[#0E1A20]"
                            : "text-[#EBE0A0]"
                          : isIvory
                            ? "text-[#14303B] hover:text-[#0E1A20]"
                            : "text-[#ECE6D8] hover:text-[#FFFFFF]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="veyra-nav-pill"
                          transition={MOTION_SPRING.morph}
                          className={`absolute inset-0 -z-10 rounded-full border ${
                            isIvory
                              ? "border-[#1F4A5A]/25 bg-[#1F4A5A]/10"
                              : "border-[#C9A96B]/45 bg-[#C9A96B]/14"
                          }`}
                        />
                      )}
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                {emails.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInboxOpen(true)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                      isIvory
                        ? "border-[#1F4A5A]/30 bg-[#1F4A5A]/10 text-[#0E1A20]"
                        : "border-[#C9A96B]/40 bg-[#C9A96B]/12 text-[#EBE0A0] hover:bg-[#C9A96B]/22"
                    }`}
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
                    magnetic
                    aria-label={VEYRA_COPY.primaryCta}
                    className="min-h-[42px] px-4 sm:px-5"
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
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-full border lg:hidden cursor-pointer ${
                    isIvory
                      ? "border-[#0E1A20]/20 text-[#0E1A20]"
                      : "border-[#F4EFE3]/22 text-[#F4EFE3]"
                  }`}
                >
                  {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </GlassSurface>

          {/* Fluid mobile rounded glass navigation sheet */}
          <AnimatePresence>
            {menuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 -z-10 bg-[#070E12]/55 backdrop-blur-xs lg:hidden"
                  aria-hidden="true"
                />
                <motion.nav
                  aria-label="Mobile navigation"
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: MOTION_EASE.standard }}
                  className="mt-2.5 lg:hidden"
                >
                  <GlassSurface
                    preset={isIvory ? "adaptive-ivory" : "teal-strong"}
                    radius={26}
                    lightweight
                    className="p-3"
                  >
                    <div
                      className={`flex flex-col divide-y ${
                        isIvory ? "divide-[#0E1A20]/10" : "divide-[#F4EFE3]/10"
                      }`}
                    >
                      {NAV_LINKS.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className={`flex min-h-[48px] items-center px-3 text-sm uppercase tracking-[0.14em] transition-colors ${
                            isIvory
                              ? "text-[#0E1A20] hover:text-[#1F4A5A]"
                              : "text-[#F4EFE3] hover:text-[#EBE0A0]"
                          }`}
                        >
                          {link.label}
                        </Link>
                      ))}
                      <Link
                        href="/privacy"
                        onClick={() => setMenuOpen(false)}
                        className={`flex min-h-[48px] items-center px-3 text-sm uppercase tracking-[0.14em] transition-colors ${
                          isIvory
                            ? "text-[#24424E]"
                            : "text-[#D2CCBE] hover:text-[#EBE0A0]"
                        }`}
                      >
                        Privacy Notice
                      </Link>
                    </div>
                  </GlassSurface>
                </motion.nav>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
