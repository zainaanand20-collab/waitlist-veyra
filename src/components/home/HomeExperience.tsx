"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Pause,
  Play,
  RotateCw,
  SkipForward,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { BrandLogo } from "@/design/brand-logo";
import { VEYRA_COPY } from "@/design/tokens";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion/tokens";
import { SAMPLE_CARDS } from "@/lib/card/render-card";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import type { CardVariant, MemberRole } from "@/lib/domain/types";
import { sceneStore } from "@/scene/scene-store";
import { syncHomeSceneFromDOM } from "@/scene/homeScrollState";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { Button, Eyebrow, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

function emitNavSurface(surface: "dark" | "ivory") {
  window.dispatchEvent(new CustomEvent("veyra:surface-change", { detail: surface }));
}

export function HomeExperience() {
  const { reducedMotion } = useDemo();
  const rootRef = useRef<HTMLDivElement>(null);
  const convRef = useRef<HTMLElement>(null);
  const audRef = useRef<HTMLElement>(null);
  const journeyRef = useRef<HTMLElement>(null);
  const studioRef = useRef<HTMLElement>(null);
  const dragStageRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [introPaused, setIntroPaused] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  // 0 = pre-convergence, 1 = V locked, 2..5 = V-E-Y-R-A staggered reveal
  const [wordmarkStep, setWordmarkStep] = useState(0);
  const [activeRole, setActiveRole] = useState<MemberRole>("professional");
  const [hoveredRole, setHoveredRole] = useState<MemberRole | null>(null);
  const [cardVariant, setCardVariant] = useState<CardVariant>("professional");
  const [flipped, setFlipped] = useState(false);
  const [journeyActiveStep, setJourneyActiveStep] = useState(0);
  const journeySheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sceneStore.chapter = reducedMotion ? "hero" : "awakening";
    sceneStore.introProgress = reducedMotion ? 1 : 0;
    sceneStore.introPaused = false;
    sceneStore.cardVariant = cardVariant;
    sceneStore.cardData = SAMPLE_CARDS[cardVariant];
    sceneStore.cardFlipped = false;
    sceneStore.cardZoom = 0;
    sceneStore.showcaseVisible = 1;
    sceneStore.ivoryBlend = 0;
    emitNavSurface("dark");

    if (reducedMotion) {
      setIntroDone(true);
      setWordmarkStep(5);
      return;
    }

    const id = window.setInterval(() => {
      const p = sceneStore.introProgress;
      if (p >= 0.96) {
        setIntroDone(true);
        setWordmarkStep(5);
        if (sceneStore.chapter === "awakening") {
          sceneStore.chapter = "hero";
        }
      } else if (p > 0.68) setWordmarkStep(5);
      else if (p > 0.60) setWordmarkStep(4);
      else if (p > 0.52) setWordmarkStep(3);
      else if (p > 0.44) setWordmarkStep(2);
      else if (p > 0.32) setWordmarkStep(1);
    }, 60);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Single pure deterministic live-DOM scroll & resize sync (zero one-directional events!)
  useEffect(() => {
    sceneStore.onHome = true;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const sync = () => {
      const now = performance.now();
      const dt = Math.max(16, now - lastTime);
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastTime = now;
      sceneStore.scrollVelocity = Math.max(-4, Math.min(4, (dy / dt) * 1.4));

      syncHomeSceneFromDOM();

      // Sync Ivory flowing glass CSS variable & sequential step glow
      const jp = sceneStore.journeyProgress;
      if (journeySheetRef.current) {
        journeySheetRef.current.style.setProperty("--jp", jp.toFixed(4));
      }
      const active = jp < 0.30 ? 0 : jp < 0.64 ? 1 : 2;
      setJourneyActiveStep((prev) => (prev === active ? prev : active));
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("hashchange", sync);
    return () => {
      sceneStore.onHome = false;
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("hashchange", sync);
      emitNavSurface("dark");
    };
  }, []);

  const handleTogglePlay = () => {
    if (introDone) {
      // Zero scroll-position jump: keep viewport locked cleanly in-place!
      sceneStore.introProgress = 0;
      sceneStore.introPaused = false;
      sceneStore.chapter = "awakening";
      setIntroDone(false);
      setIntroPaused(false);
      setWordmarkStep(0);
      return;
    }
    const next = !introPaused;
    setIntroPaused(next);
    sceneStore.introPaused = next;
  };

  const handleSkipIntro = () => {
    sceneStore.introProgress = 1;
    sceneStore.introPaused = false;
    sceneStore.chapter = "hero";
    setIntroDone(true);
    setIntroPaused(false);
    setWordmarkStep(5);
  };

  const handleSelectRole = (role: MemberRole) => {
    setActiveRole(role);
    sceneStore.activeRole = role;
    const targetVariant: CardVariant = role === "professional" ? "professional" : "emerging";
    setCardVariant(targetVariant);
    sceneStore.cardVariant = targetVariant;
    sceneStore.cardData = SAMPLE_CARDS[targetVariant];
  };

  const handleVariantSwitch = (variant: CardVariant) => {
    setCardVariant(variant);
    sceneStore.cardVariant = variant;
    sceneStore.cardData = SAMPLE_CARDS[variant];
  };

  const handleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    sceneStore.cardFlipped = next;
  };

  const handleZoom = (delta: number) => {
    sceneStore.cardZoom = Math.max(-0.75, Math.min(0.85, Number((sceneStore.cardZoom + delta).toFixed(2))));
  };

  const handleResetCard = () => {
    setFlipped(false);
    sceneStore.cardFlipped = false;
    sceneStore.resetCardViewFlag = true;
  };

  const onRoleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const list = VEYRA_COPY.audiences;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      handleSelectRole(list[(idx + 1) % list.length].id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      handleSelectRole(list[(idx - 1 + list.length) % list.length].id);
    }
  };

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* =====================================================================
       * CHAPTER 0 & 1 — AWAKENING & UNIFIED HERO
       * Airy transparent top bar, dedicated right-third HeroSculptureV3,
       * zero wireframe clutter, zero lens covering the V emblem!
       * =================================================================== */}
      <section
        id="hero"
        aria-label="VEYRA introduction and hero"
        style={{ overflowAnchor: "none" }}
        className="relative flex min-h-[100dvh] flex-col justify-between pt-[84px] [@media(max-height:500px)]:pt-[68px] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 veyra-scrim-left hidden md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 veyra-scrim-bottom md:hidden"
        />

        {/* Compact upper showcase sky strictly for mobile portrait HeroSculptureV4 */}
        <div
          aria-hidden="true"
          className="h-[245px] sm:h-[260px] md:hidden [@media(max-height:500px)]:hidden shrink-0"
        />

        {/* Awakening Wordmark Beat — ALWAYS position:absolute so Replay Intro NEVER causes layout/scroll jump! */}
        {/* Pinned to live projected 3D gold V apex (--veyra-apex-x) with centerOnY so "Y" sits EXACTLY below V tip! */}
        <div
          id="veyra-intro-wordmark"
          className={`pointer-events-none absolute top-[260px] sm:top-[270px] md:top-auto md:bottom-[11%] left-[var(--veyra-apex-x,50%)] md:left-[var(--veyra-apex-x,70%)] -translate-x-1/2 z-10 flex justify-center transition-[opacity,translate] duration-700 ${
            introDone || wordmarkStep === 0
              ? "opacity-0 translate-y-2"
              : "opacity-100 translate-y-0"
          }`}
          aria-hidden={introDone}
        >
          <span className="sr-only">VEYRA — Where Experience Continues.</span>
          <BrandLogo
            height={26}
            responsiveHeight="clamp(26px, 3vw, 42px)"
            showV
            vRevealed={wordmarkStep >= 1}
            centerOnY
            letterReveal
            revealedCount={Math.max(0, wordmarkStep - 1)}
            showTagline={wordmarkStep >= 5}
            className="drop-shadow-[0_2px_14px_rgba(4,10,14,0.92)]"
          />
        </div>

        {/* Immediate Frame-0 Headline & CTA */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end md:justify-center px-5 sm:px-8 lg:px-14 pb-3 md:pb-0">
          <div className="max-w-[560px] lg:max-w-[600px]">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow>The Convergence of Experience</Eyebrow>
              {IS_DEMO_MODE ? (
                <StatusBadge tone="demo">Waitlist Prototype</StatusBadge>
              ) : (
                <StatusBadge tone="active">Founding Waitlist</StatusBadge>
              )}
            </div>

            <h1
              className="mt-4 text-[clamp(2.55rem,5.8vw,6rem)] font-normal leading-[0.95] tracking-[-0.024em] text-[#F4EFE3] [text-wrap:balance]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {VEYRA_COPY.heroHeadline}
            </h1>

            <p className="mt-5 max-w-lg text-[clamp(0.98rem,1.15vw,1.12rem)] leading-[1.64] text-[#D3CDC0]">
              {VEYRA_COPY.heroSupport}
            </p>

            <div className="mt-8 [@media(max-height:500px)]:mt-4 flex flex-wrap items-center gap-3.5">
              <Button href="/join" size="lg" magnetic>
                {VEYRA_COPY.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/#convergence" variant="ghost" size="lg">
                Explore the vision
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Discreet Liquid Glass Playback Controls */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:px-14 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="veyra-lg-control inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4EFE3] hover:border-[#C9A96B]/60 hover:text-[#EBE0A0] cursor-pointer"
            >
              {introDone ? (
                <><RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> Replay intro</>
              ) : introPaused ? (
                <><Play className="h-3.5 w-3.5" aria-hidden="true" /> Play</>
              ) : (
                <><Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause</>
              )}
            </button>
            {!introDone && (
              <button
                type="button"
                onClick={handleSkipIntro}
                className="veyra-lg-control inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D3CDC0] hover:border-[#C9A96B]/60 hover:text-[#EBE0A0] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" /> Skip
              </button>
            )}
          </div>
          <p
            className={`text-[11px] uppercase tracking-[0.22em] text-[#A4B4BC] transition-opacity duration-500 ${
              introDone ? "opacity-100" : "opacity-0"
            }`}
          >
            {VEYRA_COPY.tagline}
          </p>
        </div>
      </section>

      {/* =====================================================================
       * CHAPTER 2 — EXPERIENCE MEETS OPPORTUNITY
       * Open architectural negative space. Sculpted ribbons stay strictly in
       * center gutter (`lg:col-start-6`) — ZERO ribbons slicing across text!
       * =================================================================== */}
      <section
        id="convergence"
        ref={convRef}
        aria-label="Experience meets opportunity"
        className="relative z-10 scroll-mt-[88px] py-20 sm:py-36"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <Eyebrow>Chapter II · Experience Meets Opportunity</Eyebrow>
              <h2
                className="mt-4 text-[clamp(2.1rem,4.1vw,4.15rem)] font-normal leading-[1.02] tracking-[-0.018em] text-[#F4EFE3] [text-wrap:balance]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Two worlds shaped by the same ambition.
              </h2>
              <p className="mt-6 max-w-md text-[16px] sm:text-[17px] leading-[1.68] text-[#D3CDC0]">
                Decades of lived judgement rarely vanish at retirement — they simply lose a clear doorway. Here, two currents travel alongside each other to honour what each side brings, then converge into one shared future.
              </p>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-md">
                <div>
                  <span
                    className="block h-[2px] w-14 rounded-full bg-gradient-to-r from-[#C9A96B] to-[#EBE0A0]"
                    aria-hidden="true"
                  />
                  <p className="mt-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#EBE0A0]">
                    Experience
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D3CDC0]">
                    Retired leaders, engineers, clinicians and operators.
                  </p>
                </div>
                <div>
                  <span
                    className="block h-[2px] w-14 rounded-full bg-gradient-to-r from-[#3E839B] to-[#F4EFE3]/75"
                    aria-hidden="true"
                  />
                  <p className="mt-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4EFE3]">
                    Opportunity
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D3CDC0]">
                    Students, early founders and independent small businesses.
                  </p>
                </div>
              </div>
            </div>

            {/* Wide quiet center gutter left intentionally open for 3D flowing ribbons! */}
            <div className="lg:col-span-4 lg:col-start-9 pt-2 lg:pt-8">
              <Eyebrow tone="ivory">The Meaning of the Mark</Eyebrow>
              <div className="mt-8 space-y-7">
                {VEYRA_COPY.meaningLetters.map((item) => (
                  <div
                    key={item.letter}
                    className="flex items-baseline gap-6 pb-6 border-b border-[#F4EFE3]/10"
                  >
                    <span
                      className="text-3xl sm:text-4xl font-light text-[#C9A96B] shrink-0 w-9"
                      style={{ fontFamily: "var(--font-wordmark)" }}
                    >
                      {item.letter}
                    </span>
                    <div>
                      <p
                        className="text-2xl text-[#F4EFE3]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.word}
                      </p>
                      <p className="mt-1 text-sm text-[#D3CDC0]">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * CHAPTER 3 — FOUR PERSPECTIVES (Machined PerspectiveHorizonV3 + LG-02!)
       * =================================================================== */}
      <section
        id="people"
        ref={audRef}
        aria-label="Four perspectives"
        className="relative z-10 scroll-mt-[88px] py-20 sm:py-36 lg:min-h-[96svh] flex items-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 veyra-scrim-band hidden lg:block"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
          {/* Reserve compact sky directly above selector on mobile for enlarged PerspectiveHorizonV4 */}
          <div aria-hidden="true" className="h-[230px] sm:h-[250px] lg:hidden" />

          <div className="max-w-xl">
            <Eyebrow>Chapter III · Four Perspectives</Eyebrow>
            <h2
              className="mt-4 text-[clamp(2rem,4vw,3.7rem)] font-normal leading-[1.04] text-[#F4EFE3] [text-wrap:balance]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Four perspectives. One enduring horizon.
            </h2>

            {/* Dual-indicator gliding crystal LG-02 selector */}
            <GlassSurface preset="selector" radius={28} className="mt-8 inline-block max-w-full p-1.5">
              <div
                role="tablist"
                aria-label="Select audience group"
                onMouseLeave={() => setHoveredRole(null)}
                className="flex flex-wrap gap-1"
              >
                {VEYRA_COPY.audiences.map((aud, idx) => {
                  const selected = aud.id === activeRole;
                  const hovered = hoveredRole === aud.id;
                  return (
                    <button
                      key={aud.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onMouseEnter={() => setHoveredRole(aud.id)}
                      onClick={() => handleSelectRole(aud.id)}
                      onKeyDown={(e) => onRoleKeyDown(e, idx)}
                      className={`relative min-h-[42px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                        selected ? "text-[#FFFDF5]" : "text-[#D3CDC0] hover:text-[#FFFDF5]"
                      }`}
                    >
                      {hovered && !selected && (
                        <motion.span
                          layoutId="veyra-aud-hover"
                          transition={MOTION_SPRING.morph}
                          className="absolute inset-0 -z-10 rounded-full bg-[#F4EFE3]/9"
                        />
                      )}
                      {selected && (
                        <motion.span
                          layoutId="veyra-aud-active"
                          transition={MOTION_SPRING.morph}
                          className="absolute inset-0 -z-10 rounded-full border border-[#EBE0A0]/48 bg-[#EBE0A0]/16 shadow-[inset_0_1px_0_rgba(255,253,245,0.34)]"
                        />
                      )}
                      {aud.shortLabel}
                    </button>
                  );
                })}
              </div>
            </GlassSurface>

            {/* Crystal-clear LG-02 detail surface — overlapping grid cross-fade (ZERO empty flash!) */}
            <GlassSurface preset="selector" radius={28} className="mt-6 p-6 sm:p-8">
              <div className="grid">
                {VEYRA_COPY.audiences.map((aud) => {
                  const active = aud.id === activeRole;
                  return (
                    <motion.div
                      key={aud.id}
                      role="tabpanel"
                      aria-label={aud.label}
                      aria-hidden={!active}
                      initial={false}
                      animate={{
                        opacity: active ? 1 : 0,
                        y: active ? 0 : 8,
                        pointerEvents: active ? "auto" : "none",
                      }}
                      transition={{ duration: 0.32, ease: MOTION_EASE.standard }}
                      className={`col-start-1 row-start-1 ${active ? "relative z-10" : "relative z-0"}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Eyebrow tone="ivory">{aud.eyebrow}</Eyebrow>
                        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#EBE0A0]">
                          {aud.cardEdition}
                        </span>
                      </div>
                      <h3
                        className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] font-normal leading-[1.14] text-[#F4EFE3]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {aud.title}
                      </h3>
                      <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D3CDC0]">
                        {aud.description}
                      </p>
                      <ul className="mt-5 space-y-2.5 border-t border-[#F4EFE3]/12 pt-5 text-sm text-[#F4EFE3]/94">
                        {aud.valuePoints.map((pt) => (
                          <li key={pt} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A96B]"
                              aria-hidden="true"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-7">
                        <Button href={`/join?role=${aud.id}`} size="md" tabIndex={active ? 0 : -1}>
                          {aud.cta}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </GlassSurface>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * CHAPTER 4 — JOURNEY TO MEMBERSHIP (Curved Pour Scroll Wipe -> PURE IVORY!)
       * Zero grey-brown dissolve: crisp sweeping SVG meniscus cuts straight
       * from sapphire-ink velvet into luminous #F4EFE3 archival paper.
       * =================================================================== */}
      <section
        id="journey"
        ref={journeyRef}
        data-surface="ivory"
        aria-label="The journey to membership"
        className="relative z-20 scroll-mt-[48px] text-[#0E1A20]"
      >
        {/* Top Curved Pour Scroll Meniscus Wave (Dark Sapphire -> #F7F3E9 Ivory!) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-[56px] sm:h-[96px] w-full"
        >
          <path
            d="M0 120 L0 74 C 340 18, 620 112, 980 42 C 1210 2, 1340 34, 1440 52 L1440 120 Z"
            fill="#F7F3E9"
          />
          <path
            d="M0 74 C 340 18, 620 112, 980 42 C 1210 2, 1340 34, 1440 52"
            fill="none"
            stroke="#C9A96B"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
        </svg>

        <div
          ref={journeySheetRef}
          style={{ ["--jp" as string]: "0.18" }}
          className="veyra-ivory-sheet relative pt-12 pb-20 sm:pt-24 sm:pb-36 overflow-hidden"
        >
          {/* Decorative blown-glass margin sweep strictly confined to RIGHT edge (ZERO text collision!) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full hidden md:block"
            style={{
              transform: "translate3d(0, calc((var(--jp, 0.2) - 0.5) * -36px), 0)",
              transition: "transform 180ms linear",
            }}
          >
            <defs>
              <linearGradient id="v4IvoryGlassRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1F4A5A" stopOpacity="0.03" />
                <stop offset="48%" stopColor="#3E839B" stopOpacity="0.08" />
                <stop offset="82%" stopColor="#C9A96B" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#1F4A5A" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="v4IvoryEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#C9A96B" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#1F4A5A" stopOpacity="0.30" />
              </linearGradient>
            </defs>
            <path
              d="M 1185 -30 C 1100 180, 1345 350, 1270 590 C 1220 740, 1315 840, 1385 930 L 1470 930 L 1470 -30 Z"
              fill="url(#v4IvoryGlassRibbon)"
            />
            <path
              d="M 1185 -30 C 1100 180, 1345 350, 1270 590 C 1220 740, 1315 840, 1385 930"
              stroke="url(#v4IvoryEdge)"
              strokeWidth="2.0"
            />
            {/* Secondary scroll-drawing champagne thread strictly inside right margin corridor */}
            <path
              d="M 1220 -20 C 1140 190, 1370 360, 1295 600 C 1250 745, 1340 840, 1405 925"
              stroke="#C9A96B"
              strokeWidth="2.6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              style={{
                strokeDashoffset: "calc(100 - (var(--jp, 0.2) * 100))",
                transition: "stroke-dashoffset 140ms linear",
              }}
            />
          </svg>

          {/* Subtle right-gutter progress rail strictly on mobile (< md, zero text overlap!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 bottom-16 right-3 w-[2px] md:hidden bg-[#1F4A5A]/12 overflow-hidden rounded-full"
          >
            <div
              className="w-full origin-top rounded-full bg-gradient-to-b from-[#1F4A5A]/60 via-[#C9A96B] to-[#1F4A5A]/45"
              style={{
                height: "100%",
                transform: "scaleY(var(--jp, 0.2))",
                transition: "transform 160ms linear",
              }}
            />
          </div>

          {/* Precision Concentric-Etched Optical Glass Lens (replaces plain circle!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[7%] top-[14%] hidden lg:block h-[268px] w-[268px]"
            style={{
              transform: "translate3d(0, calc((var(--jp, 0.2) - 0.5) * 38px), 0)",
              transition: "transform 220ms linear",
            }}
          >
            <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
              <defs>
                <radialGradient id="v4LensBody" cx="34%" cy="30%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                  <stop offset="48%" stopColor="#F6F1E6" stopOpacity="0.32" />
                  <stop offset="82%" stopColor="#1F4A5A" stopOpacity="0.09" />
                  <stop offset="100%" stopColor="#C9A96B" stopOpacity="0.16" />
                </radialGradient>
                <linearGradient id="v4LensRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                  <stop offset="35%" stopColor="#C9A96B" stopOpacity="0.48" />
                  <stop offset="72%" stopColor="#1F4A5A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.82" />
                </linearGradient>
              </defs>
              {/* Soft optical contact shadow */}
              <ellipse cx="146" cy="152" rx="118" ry="118" fill="#0E1A20" fillOpacity="0.045" />
              {/* Primary curved glass disc */}
              <circle cx="140" cy="140" r="118" fill="url(#v4LensBody)" stroke="url(#v4LensRim)" strokeWidth="1.8" />
              {/* Concentric Leica-style etched rings */}
              <circle cx="140" cy="140" r="98" stroke="#1F4A5A" strokeOpacity="0.14" strokeWidth="1" />
              <circle cx="140" cy="140" r="76" stroke="#C9A96B" strokeOpacity="0.34" strokeWidth="1" strokeDasharray="3 5" />
              <circle cx="140" cy="140" r="52" stroke="#1F4A5A" strokeOpacity="0.16" strokeWidth="1" />
              <circle cx="140" cy="140" r="24" stroke="#7A6032" strokeOpacity="0.26" strokeWidth="1" />
              {/* Fine compass cardinal ticks */}
              <line x1="140" y1="22" x2="140" y2="38" stroke="#7A6032" strokeOpacity="0.42" strokeWidth="1.2" />
              <line x1="140" y1="242" x2="140" y2="258" stroke="#1F4A5A" strokeOpacity="0.28" strokeWidth="1.2" />
              <line x1="22" y1="140" x2="38" y2="140" stroke="#1F4A5A" strokeOpacity="0.28" strokeWidth="1.2" />
              <line x1="242" y1="140" x2="258" y2="140" stroke="#7A6032" strokeOpacity="0.42" strokeWidth="1.2" />
              {/* Directional softbox caustic crescent reflections */}
              <path d="M 68 92 A 84 84 0 0 1 182 58" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 192 214 A 84 84 0 0 1 102 224" stroke="#C9A96B" strokeOpacity="0.42" strokeWidth="2.0" strokeLinecap="round" />
            </svg>
          </div>

          <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            <div className="max-w-2xl">
              <Eyebrow tone="teal">Chapter IV · The Journey to Membership</Eyebrow>
              <h2
                className="mt-4 text-[clamp(2.15rem,4.3vw,4.1rem)] font-normal leading-[1.02] text-[#0E1A20]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Three quiet steps into the founding circle.
              </h2>
            </div>

            <div className="mt-16 sm:mt-20 space-y-16 sm:space-y-22">
              {VEYRA_COPY.steps.map((step, idx) => {
                const offsetCls =
                  idx === 0 ? "lg:ml-0" : idx === 1 ? "lg:ml-[24%]" : "lg:ml-[46%]";
                const isLit = journeyActiveStep >= idx;
                return (
                  <div
                    key={step.index}
                    className={`relative max-w-xl ${offsetCls} transition-all duration-700 ${
                      isLit ? "opacity-100 translate-y-0" : "opacity-65 translate-y-2"
                    }`}
                  >
                    <div className="flex items-start gap-5">
                      <span
                        className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border text-xl font-normal tabular-nums transition-all duration-500 ${
                          isLit
                            ? "border-[#C9A96B]/75 bg-white/82 text-[#7A6032] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_12px_28px_-10px_rgba(122,96,50,0.32)]"
                            : "border-[#1F4A5A]/22 bg-[#F4EFE3]/60 text-[#21424E]/80"
                        }`}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {step.index}
                      </span>
                      <div className="pt-1">
                        <h3
                          className="text-[clamp(1.65rem,2.7vw,2.45rem)] font-normal leading-[1.12] text-[#0E1A20]"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {step.text}
                        </h3>
                        <p className="mt-3 text-[15px] sm:text-[16px] leading-relaxed text-[#21424E]">
                          {step.detail}
                        </p>
                        <span
                          aria-hidden="true"
                          className={`mt-5 block h-[2px] rounded-full transition-all duration-700 ${
                            isLit
                              ? "w-28 bg-gradient-to-r from-[#C9A96B] to-[#1F4A5A]"
                              : "w-10 bg-[#1F4A5A]/24"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Curved Pour Scroll Meniscus Wave (#EFE8D8 Ivory -> Sapphire Ink!) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block h-[56px] sm:h-[92px] w-full"
        >
          <path
            d="M0 0 L1440 0 L1440 46 C 1100 108, 720 12, 340 78 C 160 106, 60 72, 0 54 Z"
            fill="#EFE8D8"
          />
          <path
            d="M1440 46 C 1100 108, 720 12, 340 78 C 160 106, 60 72, 0 54"
            fill="none"
            stroke="#C9A96B"
            strokeOpacity="0.58"
            strokeWidth="2"
          />
        </svg>
      </section>

      {/* =====================================================================
       * CHAPTER 5 — FOUNDING MEMBERSHIP CARD STUDIO
       * Opaque physical Teal & Gold / luminous Ivory cardstock against pure
       * dark sapphire-slate cyclorama. Zero card bleed into Ch 6!
       * =================================================================== */}
      <section
        id="card-studio"
        ref={studioRef}
        aria-label="Founding membership card studio"
        className="relative z-10 scroll-mt-[48px] pt-14 pb-14 sm:pt-24 sm:pb-24 lg:pt-32 lg:pb-32 lg:min-h-[96svh] flex items-center"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14">
          {/* Compact mobile-only heading above sticky showroom so card + ALL controls share 1 viewport! */}
          <div className="mb-2.5 sm:mb-3 lg:hidden">
            <div className="flex flex-wrap items-center gap-2">
              <Eyebrow>Chapter V · Founding Edition</Eyebrow>
              <StatusBadge tone="demo">Sample Preview</StatusBadge>
            </div>
            <h2
              className="mt-1.5 sm:mt-2 text-[clamp(1.42rem,6.2vw,2.4rem)] font-normal leading-[1.06] text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              A membership object crafted to keep.
            </h2>
          </div>

          <div className="grid gap-4 lg:gap-12 lg:grid-cols-12 lg:items-center">
            {/* Compact Controls Panel — fits tightly beneath mobile sticky 3D stage! */}
            <div className="order-2 lg:order-1 lg:col-span-5 rounded-[24px] lg:rounded-none border border-[#F4EFE3]/12 lg:border-0 bg-[#08131A]/86 lg:bg-transparent p-4 sm:p-5 lg:p-0 backdrop-blur-md lg:backdrop-blur-none">
              <div className="hidden lg:block">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Eyebrow>Chapter V · Founding Edition</Eyebrow>
                  <StatusBadge tone="demo">Sample Card · Preview</StatusBadge>
                </div>
                <h2
                  className="mt-4 text-[clamp(2rem,4vw,3.55rem)] font-normal leading-[1.04] text-[#F4EFE3]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  A membership object crafted to keep.
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#D3CDC0]">
                  Every verified waitlist member receives a numbered digital founding member card (1012 × 638 ratio) with an opaque QR verification link, ready to export cleanly in square and story formats.
                </p>
              </div>

              {/* Unified edition picker (consistent "Deep Teal & Gold" / "Ivory & Teal" naming!) */}
              <GlassSurface preset="selector" radius={20} lightweight className="lg:mt-7 p-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      {
                        id: "professional" as const,
                        desktopTitle: "Professional",
                        mobileLines: ["Professional"],
                        sub: "Deep Teal & Gold",
                      },
                      {
                        id: "emerging" as const,
                        desktopTitle: "Student · Founder · Small Business",
                        mobileLines: ["Student · Founder", "& Small Business"],
                        sub: "Ivory & Teal",
                      },
                    ]
                  ).map((opt) => {
                    const active = cardVariant === opt.id;
                    const isEmerging = opt.id === "emerging";
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleVariantSwitch(opt.id)}
                        className={`relative flex min-h-[54px] flex-col justify-center rounded-[14px] px-2.5 sm:px-3 py-2 text-left cursor-pointer ${
                          active ? "text-[#F4EFE3]" : "text-[#D3CDC0] hover:text-[#F4EFE3]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="veyra-variant-pill"
                            transition={MOTION_SPRING.morph}
                            className={`absolute inset-0 -z-10 rounded-[14px] border border-[#EBE0A0]/60 ${
                              opt.id === "professional" ? "bg-[#1F4A5A]/76" : "bg-[#F4EFE3]/20"
                            }`}
                          />
                        )}
                        <span
                          className={`block font-semibold uppercase text-[#EBE0A0] leading-[1.2] ${
                            isEmerging
                              ? "text-[9.5px] sm:text-[10px] tracking-[0.04em] sm:tracking-[0.07em]"
                              : "text-[10.5px] sm:text-[11px] tracking-[0.12em]"
                          }`}
                        >
                          <span className="hidden sm:inline">{opt.desktopTitle}</span>
                          <span className="sm:hidden">
                            {opt.mobileLines[0]}
                            {opt.mobileLines[1] ? (
                              <>
                                <br />
                                {opt.mobileLines[1]}
                              </>
                            ) : null}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] sm:text-xs text-[#F4EFE3]/92 leading-tight">
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </GlassSurface>

              {/* Single compact Flip / Zoom / Reset row (keeps all 4 controls on 1 row down to 320px!) */}
              <div className="mt-3 lg:mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleFlip}
                  className="px-2.5 sm:px-5 text-[10.5px] sm:text-xs whitespace-nowrap"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {flipped ? "Show front" : "Flip to QR back"}
                </Button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.25)}
                  aria-label="Zoom card in"
                  className="veyra-lg-control inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(-0.25)}
                  aria-label="Zoom card out"
                  className="veyra-lg-control inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetCard}
                  aria-label="Reset card view"
                  className="veyra-lg-control inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 lg:mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="veyra-lg-control inline-flex items-center rounded-full px-3.5 py-1 text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] text-[#D3CDC0]">
                  Drag card to rotate · Sample preview
                </span>
              </div>

              <div className="mt-4 lg:mt-6">
                <Button href="/join" size="lg" magnetic className="w-full sm:w-auto justify-center">
                  {VEYRA_COPY.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Compact sticky mobile showroom stage — tracks exact card Y with zero page scroll conflict! */}
            <div
              ref={dragStageRef}
              className="order-1 lg:order-2 lg:col-span-7 sticky top-[68px] lg:static z-20 flex flex-col items-center pointer-events-none"
            >
              <div
                id="card-drag-stage"
                role="application"
                aria-label="Interactive 3D founding card preview — drag to rotate"
                onPointerDown={(e) => {
                  dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.lastX;
                  const dy = e.clientY - dragRef.current.lastY;
                  dragRef.current.lastX = e.clientX;
                  dragRef.current.lastY = e.clientY;
                  sceneStore.cardDragYaw += dx * 0.008;
                  sceneStore.cardDragPitch = Math.max(-0.75, Math.min(0.75, sceneStore.cardDragPitch + dy * 0.006));
                }}
                onPointerUp={() => { dragRef.current.active = false; }}
                style={{ touchAction: "none" }}
                className="pointer-events-auto h-[168px] min-[370px]:h-[210px] sm:h-[260px] lg:h-[min(440px,62vh)] w-[86%] lg:w-full cursor-grab active:cursor-grabbing select-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * CHAPTER 6 — CLOSING CONVERGENCE (100% uncluttered, ZERO ghost card!)
       * =================================================================== */}
      <section
        id="closing"
        ref={closingRef}
        aria-label="Claim your founding card"
        className="relative z-10 py-24 sm:py-44 text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 56% 52% at 50% 48%, rgba(19,52,67,0.34) 0%, transparent 72%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <Eyebrow>Begin Your Chapter</Eyebrow>
          <h2
            className="mt-5 text-[clamp(2.65rem,6vw,5.4rem)] font-normal leading-[0.98] tracking-[-0.022em] text-[#F4EFE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Join the founding waitlist.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15px] sm:text-[17px] leading-relaxed text-[#D3CDC0]">
            {IS_DEMO_MODE
              ? "A calm two-minute onboarding flow with simulated email verification and instant deterministic PNG card exports."
              : "A calm two-minute onboarding flow with email verification and instant founding member card exports."}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button href="/join" size="lg" magnetic>
              {VEYRA_COPY.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {IS_DEMO_MODE && (
              <Button href="/admin" variant="ghost" size="lg">
                Inspect Admin Demo
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
