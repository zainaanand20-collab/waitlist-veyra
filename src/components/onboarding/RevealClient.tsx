"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Share2, RotateCw, RotateCcw, ShieldCheck, ArrowRight } from "lucide-react";
import { VEYRA_COPY } from "@/design/tokens";
import {
  formatJoiningMonth,
  type CardRenderData,
} from "@/lib/card/render-card";
import { cardFrontCity } from "@/lib/domain/privacy";
import { demoRepo } from "@/lib/repo/demo-repo";
import { sceneStore } from "@/scene/scene-store";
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
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    void (async () => {
      const id = await demoRepo.getActiveSessionMemberId();
      if (!id) {
        setLoading(false);
        return;
      }
      const bundle = await demoRepo.getMemberBundle(id);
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
      sceneStore.revealElapsed = reducedMotion ? 4.5 : 0;
      sceneStore.revealActive = true;
      setLoading(false);

      if (reducedMotion) {
        setActionsVisible(true);
      } else {
        window.setTimeout(() => {
          setActionsVisible(true);
          sceneStore.chapter = "complete";
        }, 4200);
      }
    })();

    return () => {
      sceneStore.revealActive = false;
    };
  }, [reducedMotion]);

  const replayReveal = () => {
    setFlipped(false);
    sceneStore.cardFlipped = false;
    sceneStore.cardDragYaw = 0;
    sceneStore.cardDragPitch = 0;
    sceneStore.revealElapsed = 0;
    sceneStore.revealActive = true;
    sceneStore.chapter = "reveal";
    setActionsVisible(false);
    window.setTimeout(() => {
      setActionsVisible(true);
      sceneStore.chapter = "complete";
    }, 4200);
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
          description="Complete registration and simulated OTP verification to experience the card reveal."
          action={<Button href="/join">Claim your founding card</Button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-[1200px] flex-col items-center justify-between px-5 pt-24 pb-12 sm:px-8">
      <div
        className={`text-center transition-all duration-700 ${
          actionsVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Eyebrow>Chapter VIII · {bundleData.memberNo}</Eyebrow>
          <StatusBadge tone="demo">Demo Synthetic Card</StatusBadge>
        </div>
        <h1
          className="mt-3 text-[clamp(2.2rem,4.8vw,3.6rem)] font-normal leading-[1.04] text-[#F4EFE3]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {VEYRA_COPY.successHeadline}
        </h1>
      </div>

      {/* Interactive Drag-to-Rotate zone directly over the 3D card */}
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
        className="my-2 flex h-[310px] sm:h-[380px] lg:h-[420px] w-full max-w-3xl items-end justify-center cursor-grab active:cursor-grabbing select-none touch-pan-y"
      >
        {actionsVisible && (
          <span className="translate-y-4 rounded-[2px] border border-[#F4EFE3]/14 bg-[#0E1A20]/82 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[#C8C2B4]">
            Drag to rotate · {bundleData.variant === "professional" ? "Deep Teal & Gold" : "Ivory & Teal"}
          </span>
        )}
      </div>

      <div
        className={`w-full max-w-3xl text-center transition-all duration-700 ${
          actionsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="md" onClick={() => setExportOpen(true)}>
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

        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 text-xs text-[#C8C2B4]">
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
