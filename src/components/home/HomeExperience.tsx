"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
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
import type { CardVariant, MemberRole } from "@/lib/domain/types";
import { sceneStore, setSceneChapter } from "@/scene/scene-store";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { Button, Eyebrow, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

gsap.registerPlugin(ScrollTrigger);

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
  const [letterCount, setLetterCount] = useState(0);
  const [activeRole, setActiveRole] = useState<MemberRole>("professional");
  const [hoveredRole, setHoveredRole] = useState<MemberRole | null>(null);
  const [cardVariant, setCardVariant] = useState<CardVariant>("professional");
  const [flipped, setFlipped] = useState(false);
  const [journeyActiveStep, setJourneyActiveStep] = useState(0);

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
      setLetterCount(4);
      return;
    }

    const id = window.setInterval(() => {
      const p = sceneStore.introProgress;
      if (p >= 0.96) {
        setIntroDone(true);
        setLetterCount(4);
        if (sceneStore.chapter === "awakening") {
          sceneStore.chapter = "hero";
        }
      } else if (p > 0.56) setLetterCount(4);
      else if (p > 0.44) setLetterCount(3);
      else if (p > 0.34) setLetterCount(2);
      else if (p > 0.22) setLetterCount(1);
    }, 60);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Single authoritative native-scroll GSAP ScrollTrigger spine (reversible, zero hijacking!)
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          sceneStore.pageScroll = self.progress;
          const now = performance.now();
          const dt = Math.max(16, now - lastTime);
          const dy = window.scrollY - lastScrollY;
          lastScrollY = window.scrollY;
          lastTime = now;
          sceneStore.scrollVelocity = Math.max(-4, Math.min(4, (dy / dt) * 1.4));

          if (journeyRef.current) {
            const r = journeyRef.current.getBoundingClientRect();
            const inIvory = r.top < 78 && r.bottom > 118;
            emitNavSurface(inIvory ? "ivory" : "dark");
          }
          // Guarantee zero ghost card whenever closing section enters viewport
          if (closingRef.current) {
            const cr = closingRef.current.getBoundingClientRect();
            if (cr.top < window.innerHeight * 0.85) {
              sceneStore.showcaseVisible = 0;
              if (sceneStore.chapter === "showcase") {
                setSceneChapter("closing");
              }
            }
          }
        },
      });

      if (convRef.current) {
        ScrollTrigger.create({
          trigger: convRef.current,
          start: "top 68%",
          end: "bottom 36%",
          scrub: 0.55,
          onEnter: () => { setSceneChapter("convergence"); emitNavSurface("dark"); },
          onEnterBack: () => { setSceneChapter("convergence"); emitNavSurface("dark"); },
          onLeaveBack: () => {
            setSceneChapter(sceneStore.introProgress >= 0.94 ? "hero" : "awakening");
            emitNavSurface("dark");
          },
          onUpdate: (self) => { sceneStore.convergenceProgress = self.progress; },
        });
      }

      if (audRef.current) {
        ScrollTrigger.create({
          trigger: audRef.current,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: () => { setSceneChapter("audience"); emitNavSurface("dark"); },
          onEnterBack: () => { setSceneChapter("audience"); emitNavSurface("dark"); },
        });
      }

      if (journeyRef.current) {
        ScrollTrigger.create({
          trigger: journeyRef.current,
          start: "top 68%",
          end: "bottom 38%",
          scrub: 0.45,
          onEnter: () => { setSceneChapter("journey"); },
          onEnterBack: () => { setSceneChapter("journey"); },
          onUpdate: (self) => {
            const p = self.progress;
            sceneStore.journeyProgress = p;
            const active = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            setJourneyActiveStep((prev) => (prev === active ? prev : active));
          },
        });
      }

      if (studioRef.current) {
        ScrollTrigger.create({
          trigger: studioRef.current,
          start: "top 72%",
          end: "bottom 26%",
          onEnter: () => {
            setSceneChapter("showcase");
            sceneStore.showcaseVisible = 1;
            emitNavSurface("dark");
          },
          onEnterBack: () => {
            setSceneChapter("showcase");
            sceneStore.showcaseVisible = 1;
            emitNavSurface("dark");
          },
          onLeave: () => {
            sceneStore.showcaseVisible = 0;
            setSceneChapter("closing");
          },
          onLeaveBack: () => {
            sceneStore.showcaseVisible = 0;
          },
          onUpdate: (self) => {
            const p = self.progress;
            const mobile = window.innerWidth < 640;
            if (mobile && dragStageRef.current) {
              const dr = dragStageRef.current.getBoundingClientRect();
              const vis = dr.bottom < 160 ? 0 : dr.bottom < 300 ? (dr.bottom - 160) / 140 : 1;
              sceneStore.showcaseVisible = Math.max(0, Math.min(1, vis));
            } else {
              sceneStore.showcaseVisible = p > 0.80 ? Math.max(0, 1 - (p - 0.80) / 0.16) : 1;
            }
          },
        });
      }

      if (closingRef.current) {
        ScrollTrigger.create({
          trigger: closingRef.current,
          start: "top 86%",
          end: "bottom bottom",
          onEnter: () => {
            setSceneChapter("closing");
            sceneStore.showcaseVisible = 0;
            emitNavSurface("dark");
          },
          onEnterBack: () => {
            setSceneChapter("closing");
            sceneStore.showcaseVisible = 0;
            emitNavSurface("dark");
          },
        });
      }
    }, rootRef);

    return () => {
      ctx.revert();
      emitNavSurface("dark");
    };
  }, []);

  const handleTogglePlay = () => {
    if (introDone) {
      sceneStore.introProgress = 0;
      sceneStore.introPaused = false;
      sceneStore.chapter = "awakening";
      setIntroDone(false);
      setIntroPaused(false);
      setLetterCount(0);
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
    setLetterCount(4);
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

  const currentAudience =
    VEYRA_COPY.audiences.find((a) => a.id === activeRole) ?? VEYRA_COPY.audiences[0];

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

        {/* Quiet upper showcase sky strictly for mobile portrait HeroSculptureV3 */}
        <div
          aria-hidden="true"
          className="h-[260px] sm:h-[270px] md:hidden [@media(max-height:500px)]:hidden shrink-0"
        />

        {/* Awakening Wordmark Beat (tagline strictly hidden until EYRA finishes) */}
        <div
          className={`pointer-events-none relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 transition-all duration-700 ${
            introDone
              ? "opacity-0 -translate-y-2 h-0 overflow-hidden"
              : "opacity-100 translate-y-0 mb-2 md:mb-0 md:flex md:justify-end md:pr-[12%]"
          }`}
          aria-hidden={introDone}
        >
          <BrandLogo
            height={26}
            showV={false}
            letterReveal
            revealedCount={letterCount}
            showTagline={letterCount >= 4}
          />
        </div>

        {/* Immediate Frame-0 Headline & CTA */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end md:justify-center px-5 sm:px-8 lg:px-14 pb-3 md:pb-0">
          <div className="max-w-[560px] lg:max-w-[600px]">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow>The Convergence of Experience</Eyebrow>
              <StatusBadge tone="demo">Waitlist Prototype</StatusBadge>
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
        className="relative z-10 scroll-mt-[96px] py-28 sm:py-40"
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
        className="relative z-10 scroll-mt-[96px] py-28 sm:py-40 lg:min-h-[96svh] flex items-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 veyra-scrim-left hidden lg:block"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
          {/* Reserve clear sky above selector on mobile for machined PerspectiveHorizonV3 */}
          <div aria-hidden="true" className="h-[250px] sm:h-[260px] lg:hidden" />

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

            {/* Crystal-clear LG-02 detail surface (lower opacity, crisp refraction edge!) */}
            <GlassSurface preset="selector" radius={28} className="mt-6 p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAudience.id}
                  role="tabpanel"
                  aria-label={currentAudience.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26, ease: MOTION_EASE.standard }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Eyebrow tone="ivory">{currentAudience.eyebrow}</Eyebrow>
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#EBE0A0]">
                      {currentAudience.cardEdition}
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] font-normal leading-[1.14] text-[#F4EFE3]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {currentAudience.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D3CDC0]">
                    {currentAudience.description}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-[#F4EFE3]/12 pt-5 text-sm text-[#F4EFE3]/94">
                    {currentAudience.valuePoints.map((pt) => (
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
                    <Button href={`/join?role=${currentAudience.id}`} size="md">
                      {currentAudience.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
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

        <div className="veyra-ivory-sheet relative pt-16 pb-28 sm:pt-24 sm:pb-36 overflow-hidden">
          {/* Flowing golden spatial current connecting Steps 01 -> 02 -> 03 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 720"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          >
            <defs>
              <linearGradient id="v3JourneyRiver" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1F4A5A" stopOpacity="0.14" />
                <stop offset="50%" stopColor="#C9A96B" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#1F4A5A" stopOpacity="0.24" />
              </linearGradient>
            </defs>
            <path
              d="M -40 100 C 300 40, 420 330, 620 355 S 960 560, 1240 620"
              stroke="url(#v3JourneyRiver)"
              strokeWidth="2.6"
            />
          </svg>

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
                    className={`relative max-w-xl ${offsetCls} transition-opacity duration-500 ${
                      isLit ? "opacity-100" : "opacity-88"
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className="text-4xl sm:text-5xl font-light text-[#7A6032] tabular-nums shrink-0"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {step.index}
                      </span>
                      <div>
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
                          className={`mt-5 block h-[1.5px] rounded-full transition-all duration-700 ${
                            isLit
                              ? "w-28 bg-gradient-to-r from-[#C9A96B] to-[#1F4A5A]"
                              : "w-12 bg-[#1F4A5A]/30"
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
        className="relative z-10 scroll-mt-[48px] pt-28 pb-24 sm:pt-36 sm:pb-36 lg:min-h-[96svh] flex items-center"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 lg:items-center">
            <div className="order-2 lg:order-1 lg:col-span-5 rounded-[28px] border border-[#F4EFE3]/10 bg-[#09151C]/78 p-5 backdrop-blur-md lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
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

              <GlassSurface preset="selector" radius={22} lightweight className="mt-7 p-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      { id: "professional" as const, title: "Professional", sub: "Deep Teal & Gold" },
                      { id: "emerging" as const, title: "Student · Founder · Business", sub: "Ivory & Deep Teal" },
                    ]
                  ).map((opt) => {
                    const active = cardVariant === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleVariantSwitch(opt.id)}
                        className={`relative min-h-[60px] rounded-[16px] px-4 py-3 text-left cursor-pointer ${
                          active ? "text-[#F4EFE3]" : "text-[#D3CDC0] hover:text-[#F4EFE3]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="veyra-variant-pill"
                            transition={MOTION_SPRING.morph}
                            className={`absolute inset-0 -z-10 rounded-[16px] border border-[#EBE0A0]/60 ${
                              opt.id === "professional" ? "bg-[#1F4A5A]/72" : "bg-[#F4EFE3]/20"
                            }`}
                          />
                        )}
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EBE0A0]">
                          {opt.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#F4EFE3]/90">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </GlassSurface>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={handleFlip}>
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {flipped ? "Show front" : "Flip to QR back"}
                </Button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.25)}
                  aria-label="Zoom card in"
                  className="veyra-lg-control inline-flex h-11 w-11 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(-0.25)}
                  aria-label="Zoom card out"
                  className="veyra-lg-control inline-flex h-11 w-11 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetCard}
                  aria-label="Reset card view"
                  className="veyra-lg-control inline-flex h-11 w-11 items-center justify-center rounded-full text-[#F4EFE3] hover:border-[#C9A96B]/60 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7">
                <Button href="/join" size="lg" magnetic>
                  {VEYRA_COPY.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div ref={dragStageRef} className="order-1 lg:order-2 lg:col-span-7 flex flex-col items-center">
              <div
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
                className="h-[270px] sm:h-[340px] lg:h-[420px] w-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
              />
              <span className="veyra-lg-control mt-4 inline-flex items-center rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D3CDC0]">
                Drag to rotate · Sample preview only
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * CHAPTER 6 — CLOSING CONVERGENCE (100% uncluttered, ZERO ghost card!)
       * =================================================================== */}
      <section
        ref={closingRef}
        aria-label="Claim your founding card"
        className="relative z-10 py-32 sm:py-44 text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 48% at 50% 52%, rgba(19,52,67,0.48) 0%, rgba(7,16,21,0.92) 66%, #071015 100%)",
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
            A calm two-minute onboarding flow with simulated email verification and instant deterministic PNG card exports.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button href="/join" size="lg" magnetic>
              {VEYRA_COPY.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/admin" variant="ghost" size="lg">
              Inspect Admin Demo
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
