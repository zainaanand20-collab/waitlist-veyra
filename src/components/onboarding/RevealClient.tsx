"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Share2, RotateCw, RotateCcw, ShieldCheck, ArrowRight, SkipForward } from "lucide-react";
import { VEYRA_COPY } from "@/design/tokens";
import { MOTION_DURATION } from "@/lib/motion/tokens";
import { formatJoiningMonth, type CardRenderData } from "@/lib/card/render-card";
import { cardFrontCity } from "@/lib/domain/privacy";
import { demoRepo } from "@/lib/repo/demo-repo";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import { getActiveMemberBundleAction } from "@/app/actions/waitlist";
import { sceneStore } from "@/scene/scene-store";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { Button, EmptyState, Eyebrow, LoadingState, StatusBadge } from "@/components/ui/primitives";
import { CardExportModal } from "@/components/card/CardExportModal";
import { useDemo } from "@/components/layout/DemoProvider";

export function RevealClient() {
  const { notify, reducedMotion } = useDemo();
  const [bundleData, setBundleData] = useState<CardRenderData | null>(null);
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    void (async () => {
      let bundle = null;
      if (IS_DEMO_MODE) {
        const id = await demoRepo.getActiveSessionMemberId();
        if (!id) {
          setLoading(false);
          return;
        }
        bundle = await demoRepo.getMemberBundle(id);
      } else {
        bundle = await getActiveMemberBundleAction();
      }
      if (!bundle || !bundle.member.memberNo) {
        setLoading(false);
        return;
      }
      const origin =
        typeof window !== "undefined" ? window.location.origin : "https://veyra.example";
      const data: CardRenderData = {
        name: bundle.member.name,
        role: bundle.member.role,
        memberNo: bundle.member.memberNo,
        joiningMonth: formatJoiningMonth(bundle.member.verifiedAt ?? bundle.member.createdAt),
        city: cardFrontCity(bundle.member),
        variant: bundle.card.variant,
        verifyUrl: `${origin}/verify/${bundle.card.qrToken}`,
        isSample: false,
        isDemo: bundle.member.isDemoSynthetic,
      };
      setBundleData(data);
      setVerifyToken(bundle.card.qrToken);

      sceneStore.cardVariant = data.variant;
      sceneStore.cardData = data;
      sceneStore.cardFlipped = false;
      sceneStore.cardDragYaw = 0;
      sceneStore.cardDragPitch = 0;
      sceneStore.cardZoom = 0;
      sceneStore.chapter = "reveal";
      sceneStore.revealElapsed = reducedMotion ? MOTION_DURATION.revealSec : 0;
      sceneStore.revealActive = true;
      setLoading(false);

      if (reducedMotion) {
        setActionsVisible(true);
        sceneStore.chapter = "complete";
      } else {
        timerRef.current = window.setTimeout(() => {
          setActionsVisible(true);
          sceneStore.chapter = "complete";
        }, Math.round(MOTION_DURATION.revealSec * 1000) - 250);
      }
    })();

    return () => {
      sceneStore.revealActive = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [reducedMotion]);

  const skipReveal = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    sceneStore.revealElapsed = MOTION_DURATION.revealSec;
    sceneStore.chapter = "complete";
    setActionsVisible(true);
  };

  const replayReveal = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setFlipped(false);
    sceneStore.cardFlipped = false;
    sceneStore.cardDragYaw = 0;
    sceneStore.cardDragPitch = 0;
    sceneStore.revealElapsed = 0;
    sceneStore.revealActive = true;
    sceneStore.chapter = "reveal";
    setActionsVisible(false);
    timerRef.current = window.setTimeout(() => {
      setActionsVisible(true);
      sceneStore.chapter = "complete";
    }, Math.round(MOTION_DURATION.revealSec * 1000) - 250);
  };

  const handleShare = async () => {
    if (!verifyToken || !bundleData) return;
    const url = `${window.location.origin}/verify/${verifyToken}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `VEYRA Founding Member · ${bundleData.memberNo}`,
          text: VEYRA_COPY.tagline,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify("Verification link copied to clipboard.");
    } catch {
      notify(`Verification link: ${url}`);
    }
  };

  if (loading) {
    return (
      <div className="pt-32">
        <LoadingState label="Preparing your founding card…" />
      </div>
    );
  }

  if (!bundleData || !verifyToken) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-32 pb-20">
        <EmptyState
          title="No verified founding card yet"
          description={
            IS_DEMO_MODE
              ? "Complete registration and simulated OTP verification to experience the card reveal."
              : "Complete registration and email verification to reveal your founding member card."
          }
          action={<Button href="/join">Claim your founding card</Button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-[1280px] flex-col items-center justify-between px-5 pt-24 pb-12 sm:px-8">
      <div className="flex w-full items-start justify-between gap-4">
        <div className="w-24 hidden sm:block" />
        <div
          className={`flex-1 text-center transition-all duration-700 ${
            actionsVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Eyebrow>Chapter VIII · {bundleData.memberNo}</Eyebrow>
            {IS_DEMO_MODE && <StatusBadge tone="demo">Synthetic Demo Card</StatusBadge>}
          </div>
          <h1
            className="mt-3 text-[clamp(2.1rem,4.6vw,3.6rem)] font-normal leading-[1.04] text-[#F4EFE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {VEYRA_COPY.successHeadline}
          </h1>
        </div>
        {!actionsVisible ? (
          <button
            type="button"
            onClick={skipReveal}
            className="veyra-lg-control inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EBE0A0] cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            Skip to card
          </button>
        ) : (
          <div className="w-24 hidden sm:block" />
        )}
      </div>

      {/* Interactive drag stage — caption sits cleanly BELOW card shadow */}
      <div className="my-2 flex w-full max-w-3xl flex-col items-center">
        <div
          role="application"
          aria-label="Your founding member card — drag to rotate"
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
              -0.65,
              Math.min(0.65, sceneStore.cardDragPitch + dy * 0.006)
            );
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          className="h-[290px] sm:h-[360px] lg:h-[400px] w-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
        />
        {actionsVisible && (
          <span className="mt-10 rounded-full border border-[#F4EFE3]/15 bg-[#0E1A20]/80 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D2CCBE] backdrop-blur-md">
            Drag to rotate · {bundleData.variant === "professional" ? "Deep Teal & Gold" : "Ivory & Teal"}
          </span>
        )}
      </div>

      {/* Balanced single-row floating Liquid Glass action dock */}
      <div
        className={`w-full max-w-4xl text-center transition-all duration-700 ${
          actionsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <GlassSurface
          preset="teal"
          radius={999}
          bevelDepth={14}
          refractScale={18}
          aberration={1.6}
          className="mx-auto inline-block max-w-full p-2"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button size="md" onClick={() => setExportOpen(true)} magnetic>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download card
            </Button>
            <Button variant="teal" size="md" onClick={() => void handleShare()}>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share card
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => {
                const next = !flipped;
                setFlipped(next);
                sceneStore.cardFlipped = next;
              }}
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {flipped ? "Show front" : "Flip to QR"}
            </Button>
            <Button href="/my-card" variant="ghost" size="md">
              View my card
            </Button>
            <Button href={`/verify/${verifyToken}`} variant="ghost" size="md">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Verify link
            </Button>
          </div>
        </GlassSurface>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 text-xs text-[#D2CCBE]">
          <button
            type="button"
            onClick={replayReveal}
            className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-[#EBE0A0] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay reveal
          </button>
          <Button href="/" variant="subtle" size="sm">
            Return to homepage <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <CardExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        data={bundleData}
      />
    </div>
  );
}
