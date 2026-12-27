"use client";

import React, { Component, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { detectGpuTier, prefersReducedMotion, type GpuTier } from "./gpu-tier";
import { sceneStore } from "./scene-store";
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
 * Suspends smoothly on text/table routes (/admin, /privacy) to save battery & GPU.
 */
export function VeyraCanvas() {
  const pathname = usePathname();
  const [tier, setTier] = useState<GpuTier | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const suspended =
    pathname.startsWith("/admin") || pathname.startsWith("/privacy");

  useEffect(() => {
    setTier(detectGpuTier());
    sceneStore.reducedMotion = prefersReducedMotion();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = (e: MediaQueryListEvent) => {
      sceneStore.reducedMotion = e.matches;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneStore.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneStore.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    mq.addEventListener("change", onMq);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  if (suspended) {
    return null;
  }

  if (tier === null || tier === "fallback" || contextLost) {
    return <FallbackStage />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    >
      <CanvasErrorBoundary fallback={<FallbackStage />}>
        <Canvas
          dpr={tier === "high" ? [1, 2] : [1, 1.5]}
          camera={{ position: [0, 0.2, 8.2], fov: 36, near: 0.1, far: 45 }}
          gl={{
            antialias: tier === "high",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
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
          <SceneDirector tier={tier} />
          {tier === "high" && !sceneStore.reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={1.38}
                intensity={0.22}
                radius={0.48}
              />
              <Vignette eskil={false} offset={0.28} darkness={0.48} />
            </EffectComposer>
          )}
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
