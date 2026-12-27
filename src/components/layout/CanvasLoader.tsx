"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { FallbackStage } from "@/scene/FallbackStage";

const VeyraCanvasDynamic = dynamic(
  () => import("@/scene/VeyraCanvas").then((m) => m.VeyraCanvas),
  { ssr: false, loading: () => <FallbackStage /> }
);

/**
 * Defers WebGL chunk boot until after first HTML paint (fixing V1's 3.76s LCP stall).
 * Visitors immediately see headline, navigation, SVG stage, and working CTA on Frame 0.
 */
export function CanvasLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const w = window as Window & {
      __veyraRaf2?: number;
    };

    const onPaint = () => {
      const tid = window.setTimeout(() => {
        if (!cancelled) setReady(true);
      }, 240);
      return tid;
    };

    let innerId: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        innerId = onPaint();
      });
      w.__veyraRaf2 = raf2;
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      if (w.__veyraRaf2) window.cancelAnimationFrame(w.__veyraRaf2);
      if (innerId) window.clearTimeout(innerId);
    };
  }, []);

  if (!ready) return <FallbackStage />;
  return <VeyraCanvasDynamic />;
}
