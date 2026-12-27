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
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => {
      if (!cancelled) setReady(true);
    };

    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(mount, { timeout: 220 });
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(id);
      };
    }

    const tid = window.setTimeout(mount, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, []);

  if (!ready) return <FallbackStage />;
  return <VeyraCanvasDynamic />;
}
