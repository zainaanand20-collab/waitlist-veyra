"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GpuTier } from "../gpu-tier";
import { sceneStore } from "../scene-store";
import { createSilkPageMaterial } from "../shaders/silkShader";

const tmpBase = new THREE.Color();
const tmpDeep = new THREE.Color();
const tmpRim = new THREE.Color();

const ROLE_SAPPHIRE: Record<string, string> = {
  professional: "#133B4B",
  student: "#184658",
  founder: "#163B48",
  small_business: "#103240",
};

/**
 * VEYRA V3 — Olive-Free Abyssal Sapphire Silk Backdrop
 * Strictly stays inside cool Ink (#071015) <-> Sapphire Teal (#133443) <-> Ice Rim (#4B94AC).
 * Zero olive/brown additive gold washes, zero grey-brown RGB dissolves!
 * Uses efficient mesh resolution (`40×30` ultra, `32×24` high, `24×18` med, `14×10` low).
 */
export function SilkBackdrop({ tier }: { tier: GpuTier }) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const { geometry, material } = useMemo(() => {
    const segsX = tier === "ultra" ? 40 : tier === "high" ? 32 : tier === "medium" ? 24 : 14;
    const segsY = tier === "ultra" ? 30 : tier === "high" ? 24 : tier === "medium" ? 18 : 10;
    const geo = new THREE.PlaneGeometry(36, 24, segsX, segsY);
    const mat = createSilkPageMaterial();
    matRef.current = mat;
    return { geometry: geo, material: mat };
  }, [tier]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const mat = matRef.current;
    if (!mat) return;

    const u = mat.uniforms;
    const reduced = sceneStore.reducedMotion;
    u.uTime.value = sceneStore.sceneTime;
    u.uMotionAmp.value = reduced ? 0.0 : tier === "low" ? 0.42 : 1.0;
    u.uScrollVel.value = THREE.MathUtils.lerp(
      u.uScrollVel.value,
      reduced ? 0 : sceneStore.scrollVelocity * 0.22,
      1 - Math.exp(-5 * dt)
    );

    const px = sceneStore.pointerX * 0.5 + 0.5;
    const py = sceneStore.pointerY * -0.5 + 0.5;
    u.uPointer.value.x = THREE.MathUtils.lerp(u.uPointer.value.x, px, 1 - Math.exp(-6 * dt));
    u.uPointer.value.y = THREE.MathUtils.lerp(u.uPointer.value.y, py, 1 - Math.exp(-6 * dt));
    u.uPointerVel.value = THREE.MathUtils.lerp(
      u.uPointerVel.value,
      reduced ? 0 : sceneStore.pointerSpeed,
      1 - Math.exp(-6 * dt)
    );

    const rArr = u.uRipples.value as THREE.Vector4[];
    for (let i = 0; i < 4; i++) {
      const r = sceneStore.ripples[i];
      rArr[i].set(r.x, r.y, r.t0, r.amp);
    }

    // Strictly cool velvet ink-sapphire keyframes (NO yellow/brown mixing!)
    const ch = sceneStore.chapter;
    let base = "#071015";
    let deep = "#133443";
    let rim = "#4B94AC";
    let sheen = 0.34;
    let maskLeft = 0.46;

    if (ch === "awakening") {
      base = "#060E13";
      deep = "#102E3C";
      sheen = 0.38;
      maskLeft = 0.44;
    } else if (ch === "hero") {
      base = "#071015";
      deep = "#133849";
      rim = "#539CB4";
      sheen = 0.42;
      maskLeft = 0.48;
    } else if (ch === "convergence") {
      base = "#071218";
      deep = "#123444";
      sheen = 0.28;
      maskLeft = 0.35;
    } else if (ch === "audience") {
      base = "#071117";
      deep = ROLE_SAPPHIRE[sceneStore.activeRole] ?? "#133B4B";
      rim = sceneStore.activeRole === "student" ? "#8AC1D1" : "#4E95AC";
      sheen = 0.38;
      maskLeft = 0.46;
    } else if (ch === "showcase") {
      // Pure museum dark slate-sapphire cyclorama keeps both Teal & Ivory cards crisp!
      base = "#060D12";
      deep = sceneStore.cardVariant === "emerging" ? "#112D3A" : "#0E2733";
      sheen = 0.18;
      maskLeft = 0.42;
    } else if (ch === "closing") {
      base = "#060E13";
      deep = "#0F2B38";
      sheen = 0.26;
      maskLeft = 0.50;
    } else if (ch === "join" || ch === "verify") {
      base = "#071015";
      deep = "#0F2B37";
      sheen = 0.20;
      maskLeft = 0.50;
    } else if (ch === "reveal" || ch === "complete" || ch === "myCard") {
      base = "#060D12";
      deep = sceneStore.cardVariant === "emerging" ? "#143746" : "#102F3D";
      sheen = ch === "reveal" ? 0.36 : 0.24;
      maskLeft = 0.35;
    }

    const k = 1 - Math.exp(-3.4 * dt);
    tmpBase.set(base);
    tmpDeep.set(deep);
    tmpRim.set(rim);
    u.uBaseColor.value.lerp(tmpBase, k);
    u.uDeepColor.value.lerp(tmpDeep, k);
    u.uRimColor.value.lerp(tmpRim, k);
    u.uSheenIntensity.value = THREE.MathUtils.lerp(u.uSheenIntensity.value, sheen, k);
    u.uTextMaskLeft.value = THREE.MathUtils.lerp(u.uTextMaskLeft.value, maskLeft, k);
  });

  return <mesh position={[0, 0, -6.8]} geometry={geometry} material={material} />;
}
