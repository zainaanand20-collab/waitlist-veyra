"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
import { SAMPLE_CARDS } from "@/lib/card/render-card";
import type { CardVariant, MemberRole } from "@/lib/domain/types";
import { sceneStore, setSceneChapter } from "@/scene/scene-store";
import { Button, Eyebrow, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

gsap.registerPlugin(ScrollTrigger);

export function HomeExperience() {
  const { reducedMotion } = useDemo();
  const rootRef = useRef<HTMLDivElement>(null);
  const convRef = useRef<HTMLElement>(null);
  const audRef = useRef<HTMLElement>(null);
  const studioRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [introPaused, setIntroPaused] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [letterCount, setLetterCount] = useState(0);
  const [activeRole, setActiveRole] = useState<MemberRole>("professional");
  const [cardVariant, setCardVariant] = useState<CardVariant>("professional");
  const [flipped, setFlipped] = useState(false);

  // Sync Ch 0 intro timeline + letter stagger E-Y-R-A
  useEffect(() => {
    sceneStore.chapter = reducedMotion ? "hero" : "awakening";
    sceneStore.introProgress = reducedMotion ? 1 : 0;
    sceneStore.introPaused = false;
    sceneStore.cardVariant = cardVariant;
    sceneStore.cardData = SAMPLE_CARDS[cardVariant];
    sceneStore.cardFlipped = false;
    sceneStore.cardZoom = 0;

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
      } else if (p > 0.58) setLetterCount(4);
      else if (p > 0.48) setLetterCount(3);
      else if (p > 0.38) setLetterCount(2);
      else if (p > 0.28) setLetterCount(1);
    }, 60);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // GSAP ScrollTrigger chapter choreography (zero React churn on scroll!)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (convRef.current) {
        ScrollTrigger.create({
          trigger: convRef.current,
          start: "top 68%",
          end: "bottom 42%",
          scrub: 0.75,
          onEnter: () => setSceneChapter("convergence"),
          onEnterBack: () => setSceneChapter("convergence"),
          onLeaveBack: () =>
            setSceneChapter(sceneStore.introProgress >= 0.94 ? "hero" : "awakening"),
          onUpdate: (self) => {
            sceneStore.convergenceProgress = self.progress;
          },
        });
      }

      if (audRef.current) {
        ScrollTrigger.create({
          trigger: audRef.current,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setSceneChapter("audience"),
          onEnterBack: () => setSceneChapter("audience"),
        });
      }

      if (studioRef.current) {
        ScrollTrigger.create({
          trigger: studioRef.current,
          start: "top 62%",
          end: "bottom 25%",
          onEnter: () => setSceneChapter("showcase"),
          onEnterBack: () => setSceneChapter("showcase"),
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleTogglePlay = () => {
    if (introDone) {
      // Replay awakening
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
    sceneStore.cardZoom = Math.max(
      -0.8,
      Math.min(0.9, Number((sceneStore.cardZoom + delta).toFixed(2)))
    );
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
    <div ref={rootRef} className="relative">
      {/* CHAPTER 0 & 1 — AWAKENING INTO HERO */}
      <section
        id="hero"
        aria-label="VEYRA introduction and hero"
        className="relative flex min-h-[100svh] flex-col justify-between pt-[84px] pb-8"
      >
        {/* Directional editorial scrim keeping left typography razor legible over 3D */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 veyra-scrim-left hidden md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 veyra-scrim-bottom md:hidden"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-end md:justify-center px-5 sm:px-8 lg:px-12 pb-6 md:pb-0">
          {/* Awakening Center Wordmark Beat (smoothly clears once hero settles) */}
          <div
            className={`transition-all duration-700 ${
              introDone
                ? "pointer-events-none opacity-0 translate-y-[-12px] h-0 overflow-hidden"
                : "opacity-100 translate-y-0 mb-8 md:mb-0 md:text-center md:self-center md:mt-[32vh]"
            }`}
            aria-hidden={introDone}
          >
            <BrandLogo
              height={32}
              showV={false}
              letterReveal
              revealedCount={letterCount}
              showTagline
            />
          </div>

          {/* Primary Hero Copy (always accessible & unblocked from Frame 0!) */}
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow>The Convergence of Experience</Eyebrow>
              <StatusBadge tone="demo">Waitlist Prototype</StatusBadge>
            </div>

            <h1
              className="mt-4 text-[clamp(2.85rem,6vw,5.4rem)] font-normal leading-[0.98] tracking-[-0.02em] text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {VEYRA_COPY.heroHeadline}
            </h1>

            <p className="mt-5 max-w-lg text-[16px] sm:text-[18px] leading-[1.6] text-[#C8C2B4]">
              {VEYRA_COPY.heroSupport}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button href="/join" size="lg">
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

        {/* Play / Pause / Skip controls (PDF p.3 requirement) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/60 px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4EFE3] hover:border-[#C9A96B] hover:text-[#EBE0A0] cursor-pointer"
            >
              {introDone ? (
                <>
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay intro
                </>
              ) : introPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Play
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              )}
            </button>
            {!introDone && (
              <button
                type="button"
                onClick={handleSkipIntro}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/60 px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8C2B4] hover:border-[#C9A96B] hover:text-[#EBE0A0] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                Skip
              </button>
            )}
          </div>
          <p className={`text-[11px] uppercase tracking-[0.2em] text-[#C8C2B4]/80 ${introDone ? "block" : "hidden"}`}>
            {VEYRA_COPY.tagline}
          </p>
        </div>
      </section>

      {/* CHAPTER 2 — EXPERIENCE MEETS OPPORTUNITY (Scroll-driven path separation -> 3 steps -> convergence) */}
      <section
        id="convergence"
        ref={convRef}
        aria-label="Experience meets opportunity"
        className="relative z-10 border-t border-[#F4EFE3]/10 py-24 sm:py-32 lg:min-h-[160vh]"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start rounded-[2px] bg-[#0E1A20]/78 p-5 -mx-5 sm:mx-0 sm:p-6 lg:bg-[#0E1A20]/72 lg:backdrop-blur-[2px]">
              <Eyebrow>Chapter II · Experience Meets Opportunity</Eyebrow>
              <h2
                className="mt-4 text-[clamp(2.15rem,4.2vw,3.65rem)] font-normal leading-[1.04] tracking-[-0.015em] text-[#F4EFE3]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Two worlds shaped by the same ambition.
              </h2>
              <p className="mt-5 max-w-md text-[16px] leading-[1.68] text-[#C8C2B4]">
                Decades of lived judgement rarely vanish at retirement — they simply lose an easy doorway. Across the scroll, the two gold trajectories separate to reveal what each side brings, then reunite into one purposeful alliance.
              </p>

              {/* Editorial contrast legend (non-boxy hairline layout) */}
              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#F4EFE3]/12 pt-6">
                <div>
                  <span className="block h-[2px] w-10 bg-[#C9A96B]" aria-hidden="true" />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#EBE0A0]">
                    Experience
                  </p>
                  <p className="mt-1 text-sm text-[#C8C2B4]">
                    Retired leaders, engineers, clinicians, operators, mentors.
                  </p>
                </div>
                <div>
                  <span className="block h-[2px] w-10 bg-[#3B778C]" aria-hidden="true" />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F4EFE3]">
                    Opportunity
                  </p>
                  <p className="mt-1 text-sm text-[#C8C2B4]">
                    Students, early founders, and independent small businesses.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7 flex flex-col gap-10 lg:pt-12">
              {VEYRA_COPY.steps.map((step) => (
                <article
                  key={step.index}
                  className="border-t border-[#C9A96B]/35 bg-[#0E1A20]/90 px-6 py-8 backdrop-blur-sm sm:px-8"
                >
                  <p className="font-sans text-xs font-semibold tracking-[0.22em] text-[#EBE0A0] tabular-nums">
                    STEP {step.index}
                  </p>
                  <h3
                    className="mt-3 text-[clamp(1.65rem,2.6vw,2.2rem)] font-normal leading-[1.15] text-[#F4EFE3]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {step.text}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#C8C2B4]">
                    {step.detail}
                  </p>
                </article>
              ))}

              {/* Meaning of V-E-Y-R-A (PDF p.5) */}
              <div className="mt-4 border-t border-[#F4EFE3]/12 pt-8">
                <Eyebrow tone="ivory">The Mark</Eyebrow>
                <div className="mt-5 divide-y divide-[#F4EFE3]/10">
                  {VEYRA_COPY.meaningLetters.map((item) => (
                    <div
                      key={item.letter}
                      className="flex items-baseline justify-between gap-4 py-3"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className="w-6 text-xl font-light text-[#C9A96B]"
                          style={{ fontFamily: "var(--font-wordmark)" }}
                        >
                          {item.letter}
                        </span>
                        <span className="text-sm font-medium text-[#F4EFE3]">
                          {item.word}
                        </span>
                      </div>
                      <span className="text-right text-xs text-[#C8C2B4]">
                        {item.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 3 — THE PEOPLE OF VEYRA (Distinct 4-Node Orbital Compass) */}
      <section
        id="people"
        ref={audRef}
        aria-label="The people of VEYRA"
        className="relative z-10 border-t border-[#F4EFE3]/10 py-24 sm:py-32 lg:min-h-[100svh] flex items-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 veyra-scrim-left hidden lg:block"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-xl">
            <Eyebrow>Chapter III · The People of VEYRA</Eyebrow>
            <h2
              className="mt-4 text-[clamp(2.1rem,4vw,3.45rem)] font-normal leading-[1.06] text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Four perspectives. One enduring compass.
            </h2>

            {/* Accessible interactive audience selector */}
            <div
              role="tablist"
              aria-label="Select audience group"
              className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-2"
            >
              {VEYRA_COPY.audiences.map((aud, idx) => {
                const selected = aud.id === activeRole;
                return (
                  <button
                    key={aud.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSelectRole(aud.id)}
                    onKeyDown={(e) => onRoleKeyDown(e, idx)}
                    className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      selected
                        ? "border-[#C9A96B] bg-[#C9A96B]/18 text-[#EBE0A0]"
                        : "border-[#F4EFE3]/18 bg-[#0E1A20]/55 text-[#C8C2B4] hover:border-[#F4EFE3]/40 hover:text-[#F4EFE3]"
                    }`}
                  >
                    {aud.shortLabel}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              aria-label={currentAudience.label}
              className="mt-8 border-t border-[#C9A96B]/35 bg-[#0E1A20]/90 pt-6 pb-6 px-5 sm:p-7 backdrop-blur-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Eyebrow tone="ivory">{currentAudience.eyebrow}</Eyebrow>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#EBE0A0]">
                  {currentAudience.cardEdition}
                </span>
              </div>
              <h3
                className="mt-3 text-[clamp(1.6rem,2.5vw,2.15rem)] font-normal leading-[1.15] text-[#F4EFE3]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {currentAudience.title}
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#C8C2B4]">
                {currentAudience.description}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[#F4EFE3]/10 pt-5 text-sm text-[#F4EFE3]/90">
                {currentAudience.valuePoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-3">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A96B]"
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
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 4 — FOUNDING MEMBERSHIP CARD STUDIO */}
      <section
        id="card-studio"
        ref={studioRef}
        aria-label="Founding membership card studio"
        className="relative z-10 border-t border-[#F4EFE3]/10 pt-20 pb-20 sm:py-32 lg:min-h-[100svh] flex items-center"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-6 lg:gap-10 lg:grid-cols-12 lg:items-center">
            <div className="order-2 lg:order-1 lg:col-span-5 rounded-[2px] bg-[#0E1A20]/90 p-5 sm:p-6 lg:p-0 lg:bg-transparent">
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow>Chapter IV · Founding Edition</Eyebrow>
                <StatusBadge tone="demo">Sample Card · Preview</StatusBadge>
              </div>
              <h2
                className="mt-4 text-[clamp(2.15rem,4vw,3.5rem)] font-normal leading-[1.04] text-[#F4EFE3]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                A membership object crafted to keep.
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#C8C2B4]">
                Every verified waitlist member receives a numbered digital Founding Member Card (1012 × 638 ratio) with an opaque QR verification link, ready to export cleanly in square and story formats.
              </p>

              {/* Variant Selector */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleVariantSwitch("professional")}
                  className={`min-h-[56px] rounded-[2px] border px-4 py-3 text-left transition-colors cursor-pointer ${
                    cardVariant === "professional"
                      ? "border-[#C9A96B] bg-[#1F4A5A]/55"
                      : "border-[#F4EFE3]/16 bg-[#0E1A20]/55 hover:border-[#F4EFE3]/35"
                  }`}
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EBE0A0]">
                    Professional
                  </span>
                  <span className="mt-0.5 block text-xs text-[#F4EFE3]/85">
                    Deep Teal &amp; Gold
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVariantSwitch("emerging")}
                  className={`min-h-[56px] rounded-[2px] border px-4 py-3 text-left transition-colors cursor-pointer ${
                    cardVariant === "emerging"
                      ? "border-[#C9A96B] bg-[#F4EFE3]/16"
                      : "border-[#F4EFE3]/16 bg-[#0E1A20]/55 hover:border-[#F4EFE3]/35"
                  }`}
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EBE0A0]">
                    Student · Founder · Business
                  </span>
                  <span className="mt-0.5 block text-xs text-[#F4EFE3]/85">
                    Ivory &amp; Deep Teal
                  </span>
                </button>
              </div>

              {/* Accessible 3D Manipulation Controls */}
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={handleFlip}>
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {flipped ? "Show front" : "Flip to QR back"}
                </Button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.25)}
                  aria-label="Zoom card in"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/60 text-[#F4EFE3] hover:border-[#C9A96B] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(-0.25)}
                  aria-label="Zoom card out"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/60 text-[#F4EFE3] hover:border-[#C9A96B] cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetCard}
                  aria-label="Reset card view"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#F4EFE3]/20 bg-[#0E1A20]/60 text-[#F4EFE3] hover:border-[#C9A96B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7">
                <Button href="/join" size="lg">
                  {VEYRA_COPY.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Interactive Pointer/Touch Drag Stage positioned transparently over 3D Card */}
            <div className="order-1 lg:order-2 lg:col-span-7">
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
                  sceneStore.cardDragPitch = Math.max(
                    -0.75,
                    Math.min(0.75, sceneStore.cardDragPitch + dy * 0.006)
                  );
                }}
                onPointerUp={() => {
                  dragRef.current.active = false;
                }}
                className="relative flex h-[280px] sm:h-[360px] lg:h-[460px] w-full items-end justify-center cursor-grab active:cursor-grabbing select-none touch-pan-y"
              >
                <span className="rounded-[2px] border border-[#F4EFE3]/15 bg-[#0E1A20]/72 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#C8C2B4]">
                  Drag to rotate · Sample preview only
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING INVITATION BAND */}
      <section className="relative z-10 border-t border-[#F4EFE3]/12 bg-[#091116] py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 text-center">
          <Eyebrow>Begin Your Chapter</Eyebrow>
          <h2
            className="mx-auto mt-4 max-w-2xl text-[clamp(2.25rem,4.5vw,3.85rem)] font-normal leading-[1.06] text-[#F4EFE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Join the founding waitlist.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-[#C8C2B4]">
            A concise two-minute onboarding flow with simulated email verification and instant deterministic PNG card exports.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/join" size="lg">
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
