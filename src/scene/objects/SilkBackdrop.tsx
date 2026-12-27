"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GpuTier } from "../gpu-tier";
import { MOTION_LAMBDA } from "@/lib/motion/tokens";
import { sceneStore } from "../scene-store";
import { createSilkPageMaterial } from "../shaders/silkShader";

const tmpBase = new THREE.Color();
const tmpDeep = new THREE.Color();
const tmpSheen = new THREE.Color();

const ROLE_TINTS: Record<string, string> = {
  professional: "#1F4F5F",
  student: "#285D6C",
  founder: "#2A4B4E",
  small_business: "#1A4452",
};

/**
 * VEYRA V2 — Silk Page Backdrop + Embedded Analytical Pond Ripple
 * Spans the full viewport behind all 3D chapter actors and morphs seamlessly
 * through Sunset Scroll: Ink -> Deep Teal -> Champagne Gold -> Ivory -> Deep Teal.
 */
export function SilkBackdrop({ tier }: { tier: GpuTier }) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const { geometry, material } = useMemo(() => {
    const segsX = tier === "ultra" ? 64 : tier === "high" ? 48 : tier === "medium" ? 32 : 18;
    const segsY = tier === "ultra" ? 48 : tier === "high" ? 36 : tier === "medium" ? 24 : 12;
    const geo = new THREE.PlaneGeometry(34, 22, segsX, segsY);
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
    u.uMotionAmp.value = reduced ? 0.0 : tier === "low" ? 0.45 : 1.0;
    u.uScrollVel.value = THREE.MathUtils.lerp(
      u.uScrollVel.value,
      reduced ? 0 : sceneStore.scrollVelocity * 0.25,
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

    // Sync up to 4 analytical Pond Ripples
    const rArr = u.uRipples.value as THREE.Vector4[];
    for (let i = 0; i < 4; i++) {
      const r = sceneStore.ripples[i];
      rArr[i].set(r.x, r.y, r.t0, r.amp);
    }

    // Sunset Scroll continuous palette interpolation (strictly zero ivory bleed outside Ch 4!)
    const ch = sceneStore.chapter;
    const ivoryActive = ch === "journey";
    let targetBase = "#0C171C";
    let targetDeep = "#143542";
    let targetSheen = "#C9A96B";
    let targetSheenInt = 0.34;
    let targetIvory = 0.0;

    if (ch === "awakening") {
      targetBase = "#0A1419";
      targetDeep = "#13313D";
      targetSheenInt = 0.38;
    } else if (ch === "hero") {
      targetBase = "#0C181E";
      targetDeep = "#173D4C";
      targetSheenInt = 0.42;
    } else if (ch === "convergence") {
      targetBase = "#0E1F27";
      targetDeep = "#1F4F61";
      targetSheen = "#D9BD82";
      targetSheenInt = 0.48;
    } else if (ch === "audience") {
      targetBase = "#0D1E26";
      targetDeep = ROLE_TINTS[sceneStore.activeRole] ?? "#1F4A5A";
      targetSheen = sceneStore.activeRole === "student" ? "#EAE3D2" : "#D6BA7F";
      targetSheenInt = 0.42;
    } else if (ch === "journey") {
      targetBase = "#14303B";
      targetDeep = "#265563";
      targetSheen = "#EBE0A0";
      targetIvory = sceneStore.ivoryBlend * 0.92;
      targetSheenInt = 0.32;
    } else if (ch === "showcase") {
      // Rich dark cyclorama keeps both Teal & luminous Ivory cards sharply framed
      targetBase = "#0A1419";
      targetDeep = sceneStore.cardVariant === "emerging" ? "#173744" : "#15323E";
      targetSheen = "#C9A96B";
      targetSheenInt = 0.20;
      targetIvory = 0.0;
    } else if (ch === "closing") {
      targetBase = "#0A1419";
      targetDeep = "#183B48";
      targetSheen = "#DFC487";
      targetSheenInt = 0.45;
    } else if (ch === "join" || ch === "verify") {
      targetBase = "#0B161C";
      targetDeep = "#153643";
      targetSheenInt = 0.28;
    } else if (ch === "reveal" || ch === "complete" || ch === "myCard") {
      targetBase = "#0A151B";
      targetDeep = sceneStore.cardVariant === "emerging" ? "#234F61" : "#183E4C";
      targetSheenInt = ch === "reveal" ? 0.44 : 0.30;
    }

    const k = 1 - Math.exp(-MOTION_LAMBDA.sunsetColor * dt);
    const kIvory = ivoryActive ? k * 1.4 : 1 - Math.exp(-9.5 * dt);
    tmpBase.set(targetBase);
    tmpDeep.set(targetDeep);
    tmpSheen.set(targetSheen);
    u.uBaseColor.value.lerp(tmpBase, k);
    u.uDeepColor.value.lerp(tmpDeep, k);
    u.uSheenColor.value.lerp(tmpSheen, k);
    u.uSheenIntensity.value = THREE.MathUtils.lerp(u.uSheenIntensity.value, targetSheenInt, k);
    u.uIvoryMix.value = THREE.MathUtils.lerp(u.uIvoryMix.value, ivoryActive ? targetIvory : 0, kIvory);
    if (!ivoryActive && u.uIvoryMix.value < 0.02) u.uIvoryMix.value = 0;
  });

  return <mesh position={[0, 0, -5.8]} geometry={geometry} material={material} />;
}
