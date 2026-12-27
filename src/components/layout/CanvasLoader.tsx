"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { FallbackStage } from "@/scene/FallbackStage";

const VeyraCanvasDynamic = dynamic(
  () => import("@/scene/VeyraCanvas").then((m) => m.VeyraCanvas),
  { ssr: false }
);

/**
 * VEYRA V3 — Instant Frame-0 Paint Canvas Loader
 * Renders crisp FallbackStage SVG match-frame immediately on FCP/LCP for `/`
 * (and a pure sapphire-ink velvet backdrop with zero emblem on inner routes!),
 * fades FallbackStage cleanly out once WebGL paints its first frame, and
 * suspends cleanly on `/admin` and `/privacy` for operational reading clarity.
 */
export function CanvasLoader() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [webglPainted, setWebglPainted] = useState(false);

  const suspended = pathname.startsWith("/admin") || pathname.startsWith("/privacy");
  const showEmblem = pathname === "/";

  useEffect(() => {
    if (suspended) return;
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: number | null = null;

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const startBoot = () => {
      if (cancelled) return;
      // Wait 2 painted animation frames so HTML + FallbackStage commit FCP/LCP FIRST
      // before WebGL shader compilation touches the main thread!
      requestAnimationFrame(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (cancelled) return;
          if (w.requestIdleCallback) {
            idleId = w.requestIdleCallback(() => { if (!cancelled) setReady(true); }, { timeout: 350 });
          } else {
            timerId = window.setTimeout(() => { if (!cancelled) setReady(true); }, 200);
          }
        });
      });
    };

    if (document.readyState === "complete") {
      startBoot();
    } else {
      window.addEventListener("load", startBoot, { once: true });
      timerId = window.setTimeout(startBoot, 900);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", startBoot);
      if (idleId !== null && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [suspended]);

  if (suspended) return null;
  if (!ready) return <FallbackStage showEmblem={showEmblem} />;
  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 ${
          webglPainted ? "opacity-0" : "opacity-100"
        }`}
      >
        <FallbackStage showEmblem={showEmblem} />
      </div>
      <VeyraCanvasDynamic
        onWebglReady={() => {
          // Hold SVG match-frame for 160ms so HeroSculptureV4 commits its first GPU frame (zero blank flash!)
          window.setTimeout(() => setWebglPainted(true), 160);
        }}
      />
    </>
  );
}
