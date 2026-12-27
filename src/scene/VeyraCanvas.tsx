"use client";

import React, { Component, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import {
  detectGpuTier,
  downgradeTierOneStep,
  prefersReducedMotion,
  type GpuTier,
} from "./gpu-tier";
import { sceneStore, triggerPondRipple } from "./scene-store";
import { SceneDirector } from "./SceneDirector";
import { FallbackStage } from "./FallbackStage";

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Single persistent global WebGL stage mounted once inside RootLayout.
 * Suspends cleanly on reading/table routes (/admin, /privacy) and background tabs.
 */
export function VeyraCanvas() {
  const pathname = usePathname();
  const [tier, setTier] = useState<GpuTier | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const lastPtrRef = useRef({ x: 0, y: 0, t: 0 });

  const suspended =
    pathname.startsWith("/admin") || pathname.startsWith("/privacy");

  useEffect(() => {
    const detected = detectGpuTier();
    setTier(detected);
    sceneStore.tier = detected;
    sceneStore.reducedMotion = prefersReducedMotion();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = (e: MediaQueryListEvent) => {
      sceneStore.reducedMotion = e.matches;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      const now = performance.now();
      const dt = Math.max(8, now - lastPtrRef.current.t);
      const speed = Math.hypot(nx - lastPtrRef.current.x, ny - lastPtrRef.current.y) / (dt * 0.01);
      lastPtrRef.current = { x: nx, y: ny, t: now };
      sceneStore.pointerX = nx;
      sceneStore.pointerY = ny;
      sceneStore.pointerSpeed = Math.min(1, speed * 0.55);
    };

    const onPointerDown = (e: PointerEvent) => {
      // Spawn subtle analytical Pond Ripple at click/tap coordinates (ignored on forms/admin)
      const ch = sceneStore.chapter;
      if (ch === "join" || ch === "verify" || ch === "suspended") return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("input, textarea, select")) return;
      triggerPondRipple(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight, 0.72);
    };

    const onVis = () => {
      sceneStore.tabHidden = document.hidden;
    };

    mq.addEventListener("change", onMq);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const handleDowngrade = useCallback(() => {
    setTier((curr) => {
      if (!curr) return curr;
      const next = downgradeTierOneStep(curr);
      sceneStore.tier = next;
      return next;
    });
  }, []);

  if (suspended) return null;
  if (tier === null || tier === "fallback" || contextLost) {
    return <FallbackStage />;
  }

  const dpr: [number, number] =
    tier === "ultra"
      ? [1, 2]
      : tier === "high"
        ? [1, 1.75]
        : tier === "medium"
          ? [1, 1.5]
          : [1, 1.25];

  const enableComposer =
    (tier === "ultra" || tier === "high") && !sceneStore.reducedMotion;

  return (
    <div
      aria-hidden="true"
      data-gpu-tier={tier}
      className="pointer-events-none fixed inset-0 z-0"
    >
      <CanvasErrorBoundary fallback={<FallbackStage />}>
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0.2, 8.1], fov: 36, near: 0.1, far: 48 }}
          gl={{
            antialias: tier === "ultra" || tier === "high",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener("webglcontextlost", handleLost, false);
            dom.addEventListener("webglcontextrestored", handleRestored, false);
          }}
        >
          <SceneDirector tier={tier} onDowngrade={handleDowngrade} />
          {enableComposer && tier === "ultra" && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={1.28}
                intensity={0.14}
                radius={0.42}
              />
              <Vignette eskil={false} offset={0.32} darkness={0.38} />
            </EffectComposer>
          )}
          {enableComposer && tier === "high" && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={1.28}
                intensity={0.12}
                radius={0.42}
              />
            </EffectComposer>
          )}
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
