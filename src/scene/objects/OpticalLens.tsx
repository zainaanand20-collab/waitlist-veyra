"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { GpuTier } from "../gpu-tier";
import { MOTION_LAMBDA } from "@/lib/motion/tokens";
import { sceneStore } from "../scene-store";
import { createOpticalLensMaterial } from "../shaders/liquidGlassShader";

/**
 * VEYRA V2 — LG-01 True WebGL Convex Optical Refraction Lens
 * On Ultra/High tiers, renders the underlying WebGL scene once into a half/0.75×
 * offscreen RenderTarget (with this lens hidden!) strictly during Ch 0/1 & Ch 7
 * so the convex rounded-SDF lens genuinely refracts, magnifies, and disperses
 * the Silk Page and V emblem behind it.
 * Medium tier uses zero-FBO analytical Fresnel approximation; Low/Fallback skip it.
 */
export function OpticalLens({ tier }: { tier: GpuTier }) {
  const { gl, scene, camera, size } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const velRef = useRef({ x: 0, y: 0, lastX: 0, lastY: 0 });
  const useFbo = tier === "ultra" || tier === "high";

  const { geo, mat, rt } = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.05, 2.05, 1, 1);
    const m = createOpticalLensMaterial();
    let target: THREE.WebGLRenderTarget | null = null;
    if (useFbo) {
      const scale = tier === "ultra" ? 0.72 : 0.5;
      target = new THREE.WebGLRenderTarget(
        Math.max(128, Math.round(size.width * scale)),
        Math.max(128, Math.round(size.height * scale)),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
          depthBuffer: false,
          stencilBuffer: false,
        }
      );
      m.uniforms.uBgTex.value = target.texture;
      m.uniforms.uHasBgTex.value = 1.0;
    } else {
      m.uniforms.uHasBgTex.value = 0.0;
    }
    return { geo: g, mat: m, rt: target };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useFbo, tier]);

  useEffect(() => {
    if (!rt) return;
    const scale = tier === "ultra" ? 0.72 : 0.5;
    rt.setSize(
      Math.max(128, Math.round(size.width * scale)),
      Math.max(128, Math.round(size.height * scale))
    );
    mat.uniforms.uResolution.value.set(size.width, size.height);
  }, [size.width, size.height, rt, tier, mat]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
      rt?.dispose();
    };
  }, [geo, mat, rt]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const m = meshRef.current;
    if (!m) return;

    const ch = sceneStore.chapter;
    const active =
      tier !== "low" &&
      tier !== "fallback" &&
      (ch === "hero" || ch === "awakening" || (ch === "reveal" && sceneStore.revealElapsed < 2.2));

    const targetOp =
      ch === "hero"
        ? 0.92
        : ch === "awakening"
          ? THREE.MathUtils.smoothstep(sceneStore.introProgress, 0.35, 0.9) * 0.72
          : ch === "reveal"
            ? Math.sin(THREE.MathUtils.clamp(sceneStore.revealElapsed / 2.2, 0, 1) * Math.PI) * 0.65
            : 0;

    const kOp = 1 - Math.exp(-(active ? 4.5 : 10.5) * dt);
    mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(mat.uniforms.uOpacity.value, targetOp, kOp);
    if (!active && mat.uniforms.uOpacity.value < 0.03) {
      mat.uniforms.uOpacity.value = 0;
      m.visible = false;
      return;
    }
    m.visible = mat.uniforms.uOpacity.value > 0.015;
    if (!m.visible) return;

    const isMobile = size.width < 768;
    const anchorX = ch === "hero" ? (isMobile ? 0 : 1.78) : 0;
    const anchorY = ch === "hero" ? (isMobile ? 1.85 : 0.08) : 0.12;
    const px = sceneStore.reducedMotion ? 0 : sceneStore.pointerX * (isMobile ? 0.15 : 0.52);
    const py = sceneStore.reducedMotion ? 0 : -sceneStore.pointerY * (isMobile ? 0.1 : 0.36);
    const kPos = 1 - Math.exp(-MOTION_LAMBDA.pointerLens * dt);

    const nextX = THREE.MathUtils.lerp(m.position.x, anchorX + px, kPos);
    const nextY = THREE.MathUtils.lerp(m.position.y, anchorY + py, kPos);
    velRef.current.x = (nextX - velRef.current.lastX) / Math.max(dt, 0.008);
    velRef.current.y = (nextY - velRef.current.lastY) / Math.max(dt, 0.008);
    velRef.current.lastX = nextX;
    velRef.current.lastY = nextY;

    m.position.set(nextX, nextY, ch === "hero" ? 0.65 : 0.85);
    const targetScale = isMobile ? 0.62 : ch === "reveal" ? 1.25 : 0.96;
    m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, targetScale, kPos));
    m.quaternion.copy(camera.quaternion);

    mat.uniforms.uTime.value = sceneStore.sceneTime;
    mat.uniforms.uSquish.value.x = THREE.MathUtils.clamp(velRef.current.x * 0.08, -0.5, 0.5);
    mat.uniforms.uSquish.value.y = THREE.MathUtils.clamp(velRef.current.y * 0.08, -0.5, 0.5);

    // Offscreen refraction pass (hides lens itself so zero feedback loop!)
    if (rt && useFbo && !sceneStore.tabHidden) {
      const prevTarget = gl.getRenderTarget();
      const prevVis = m.visible;
      m.visible = false;
      gl.setRenderTarget(rt);
      gl.render(scene, camera);
      gl.setRenderTarget(prevTarget);
      m.visible = prevVis;
    }
  });

  if (tier === "low" || tier === "fallback") return null;
  return <mesh ref={meshRef} geometry={geo} material={mat} visible={false} renderOrder={4} />;
}
