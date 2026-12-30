"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, WifiOff, Mail } from "lucide-react";
import { BrandLogo } from "@/design/brand-logo";
import { VEYRA_COPY } from "@/design/tokens";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion/tokens";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { Button } from "@/components/ui/primitives";
import { useDemo } from "./DemoProvider";

const NAV_LINKS = [
  { href: "/#convergence", sectionId: "convergence", label: "Vision" },
  { href: "/#people", sectionId: "people", label: "People" },
  { href: "/#journey", sectionId: "journey", label: "Journey" },
  { href: "/#card-studio", sectionId: "card-studio", label: "Card" },
  { href: "/my-card", sectionId: "", label: "My Card" },
];

/**
 * VEYRA V3 — Scroll-Morphing Adaptive Liquid Glass Header
 * - At scrollY < 32px on `/`: airy full-width transparent top bar (ZERO boxy pill over Hero sky!).
 * - Once scrolled (or on secondary routes): smoothly compresses into a floating 52px `LG-01`
 *   optical capsule with crisp Snell bezel refraction and gliding `layoutId` active indicator.
 * - Adapts instantly to `#F4EFE3` Ivory clearing (`data-surface="ivory"`).
 */
export function SiteHeader() {
  const pathname = usePathname();
  const { offline, emails, setInboxOpen } = useDemo();
  const [scrolled, setScrolled] = useState(false);
  const [surface, setSurface] = useState<"dark" | "ivory">("dark");
  const [activeSection, setActiveSection] = useState<string>("");
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isFloatingPill = !isHome || scrolled;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (pathname === "/") {
        const j = document.getElementById("journey");
        if (j) {
          const r = j.getBoundingClientRect();
          const inIvory = r.top < 78 && r.bottom > 118;
          setSurface((prev) =>
            prev === (inIvory ? "ivory" : "dark") ? prev : inIvory ? "ivory" : "dark"
          );
        }
      } else {
        setSurface("dark");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Continuous IntersectionObserver active-section indicator on homepage
  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }
    const ids = ["convergence", "people", "journey", "card-studio"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        } else if (window.scrollY < 260) {
          setActiveSection("");
        }
      },
      { rootMargin: "-25% 0px -50% 0px", threshold: [0.05, 0.25, 0.5] }
    );
    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    if (pathname !== "/") setSurface("dark");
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

  const isIvory = surface === "ivory" && isHome;
  const showJoinCta = pathname !== "/join" && pathname !== "/verify-email";

  const barInner = (
    <div
      className={`flex items-center justify-between gap-3 transition-[height,padding] duration-300 ${
        isFloatingPill
          ? "h-[52px] sm:h-[56px] px-4 sm:px-5"
          : "h-[68px] sm:h-[76px] px-5 sm:px-8 lg:px-14"
      }`}
    >
      <Link
        href="/"
        aria-label="VEYRA home"
        className="inline-flex min-h-[44px] items-center shrink-0 pl-0.5"
      >
        <BrandLogo height={isFloatingPill ? 17 : 20} tone={isIvory ? "light" : "dark"} />
      </Link>

      <nav
        aria-label="Primary navigation"
        onMouseLeave={() => setHoveredHref(null)}
        className="hidden lg:flex items-center gap-0.5"
      >
        {NAV_LINKS.map((link) => {
          const isRouteActive =
            link.href !== "/" &&
            !link.href.startsWith("/#") &&
            pathname.startsWith(link.href);
          const isSecActive = isHome && link.sectionId && activeSection === link.sectionId;
          const active = Boolean(isRouteActive || isSecActive);
          const hovered = hoveredHref === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              onMouseEnter={() => setHoveredHref(link.href)}
              className={`relative inline-flex min-h-[38px] items-center rounded-full px-3.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] ${
                active
                  ? isIvory
                    ? "text-[#0E1A20]"
                    : "text-[#FFFDF5]"
                  : isIvory
                    ? "text-[#21424E] hover:text-[#0E1A20]"
                    : "text-[#D3CDC0] hover:text-[#FFFDF5]"
              }`}
            >
              {/* Gliding optical hover lens pill */}
              {hovered && !active && (
                <motion.span
                  layoutId="veyra-nav-hover"
                  transition={MOTION_SPRING.morph}
                  className={`absolute inset-0 -z-10 rounded-full ${
                    isIvory ? "bg-[#1F4A5A]/8" : "bg-[#F4EFE3]/9"
                  }`}
                />
              )}
              {/* Sculpted contour-arch active glass droplet lens with meniscus top crest */}
              {active && (
                <motion.span
                  layoutId="veyra-nav-active"
                  transition={MOTION_SPRING.morph}
                  className={`absolute inset-0 -z-10 rounded-full overflow-hidden ${
                    isIvory ? "veyra-nav-contour-ivory" : "veyra-nav-contour-dark"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-[18%] right-[18%] h-[2px] rounded-full ${
                      isIvory
                        ? "bg-gradient-to-r from-transparent via-[#1F4A5A]/45 to-transparent"
                        : "bg-gradient-to-r from-transparent via-[#FFFDF2]/85 to-transparent"
                    }`}
                  />
                </motion.span>
              )}
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        {IS_DEMO_MODE && emails.length > 0 && (
          <button
            type="button"
            onClick={() => setInboxOpen(true)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer ${
              isIvory
                ? "border-[#1F4A5A]/28 bg-[#1F4A5A]/10 text-[#0E1A20]"
                : "border-[#C9A96B]/40 bg-[#C9A96B]/14 text-[#EBE0A0] hover:bg-[#C9A96B]/24"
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
            className="min-h-[40px] px-4 sm:px-5"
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
              : "border-[#F4EFE3]/24 text-[#F4EFE3]"
          }`}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );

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
        data-scrolled={isFloatingPill ? "true" : "false"}
        className={`fixed left-0 right-0 z-40 transition-[padding,top] duration-500 ${
          offline
            ? "top-12 px-3 sm:px-6"
            : isFloatingPill
              ? "top-2.5 sm:top-3 px-3 sm:px-6 lg:px-8"
              : "top-0 px-0"
        }`}
      >
        <div
          className={`mx-auto transition-[max-width] duration-500 ${
            isFloatingPill ? "max-w-[1280px]" : "max-w-[1440px]"
          }`}
        >
          {isFloatingPill ? (
            <GlassSurface
              preset={isIvory ? "nav-ivory" : "nav"}
              radius={999}
              refract={!pathname.startsWith("/admin")}
              lightweight={pathname.startsWith("/admin")}
            >
              {barInner}
            </GlassSurface>
          ) : (
            barInner
          )}

          {/* Mobile Liquid Glass Drawer Sheet (LG-05) */}
          <AnimatePresence>
            {menuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 -z-10 bg-[#050C10]/62 backdrop-blur-xs lg:hidden"
                  aria-hidden="true"
                />
                <motion.nav
                  aria-label="Mobile navigation"
                  initial={{ opacity: 0, y: -12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: MOTION_EASE.standard }}
                  className="mx-3 mt-2.5 lg:hidden"
                >
                  <GlassSurface
                    preset={isIvory ? "modal-ivory" : "modal"}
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
                          className={`flex min-h-[48px] items-center px-3.5 text-sm uppercase tracking-[0.14em] ${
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
                        className={`flex min-h-[48px] items-center px-3.5 text-sm uppercase tracking-[0.14em] ${
                          isIvory
                            ? "text-[#21424E]"
                            : "text-[#D3CDC0] hover:text-[#EBE0A0]"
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
