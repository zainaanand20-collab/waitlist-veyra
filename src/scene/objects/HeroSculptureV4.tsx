"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { computeFrustum, getHeroPlacement } from "../framing";
import { sceneStore, wallClockFade } from "../scene-store";
import { buildSilkDrapeGeometry } from "../geometry/silkDrape";
import { buildTaperedRibbonGeometry } from "../geometry/taperedRibbon";
import { createSatinGoldClothMaterial } from "../shaders/satinGoldClothShader";
import { createBlownGlassSheetMaterial } from "../shaders/blownGlassSheetShader";
import { createLiquidGoldMaterial } from "../shaders/liquidGoldShader";
import { createGlassArcMaterial } from "../shaders/liquidGlassArcShader";

/**
 * VEYRA V4 — Checkpoint 2 Signature Hero Installation
 * Direction C: "Calligraphic Liquid Silk & Blown Sapphire Glass"
 *
 * Replaces V3's rigid extruded block V & horn stubs with:
 * - TWO broad, continuous, cambered brushed satin-gold silk wings sweeping gracefully
 *   down from upper spatial regions into a razor-clean central molten V convergence tip
 *   (preserving an unmistakable open slender V aperture!).
 * - FOUR sculpted blown Venetian smoked-sapphire glass drapes (2 deep behind, 2 curling
 *   across the foreground!) catching cool ice-pearl meniscus lips and warm champagne caustics.
 * - Live wave breathing + damped pointer warp + subtle click-ripple propagation.
 * - Seamless 6-beat opening sequence (`0..4.6s`).
 */
export function HeroSculptureV4() {
  const rootRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const gutterRef = useRef<THREE.Group>(null);
  const closingRef = useRef<THREE.Group>(null);
  const lastWallRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);
  const rippleRef = useRef<number>(0);
  const lastRippleIdRef = useRef<number>(0);
  const apexProjRef = useRef(new THREE.Vector3());

  const assets = useMemo(() => {
    // 1. Primary Satin Gold Silk Wings — graceful asymmetric curves staying BELOW navbar!
    // Left rises subtly higher/wider; right weaves slightly deeper in Z -> organic, NEVER mirrored!
    const goldLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.32, 1.78, -0.26),
      new THREE.Vector3(-1.02, 1.14, 0.12),
      new THREE.Vector3(-0.72, 0.36, 0.24),
      new THREE.Vector3(-0.34, -0.48, 0.08),
      new THREE.Vector3(-0.08, -1.08, 0.015),
      new THREE.Vector3(0.012, -1.36, 0.012),
    ]);
    const goldRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.24, 1.68, -0.38),
      new THREE.Vector3(0.98, 1.08, -0.14),
      new THREE.Vector3(0.74, 0.34, -0.20),
      new THREE.Vector3(0.35, -0.46, 0.02),
      new THREE.Vector3(0.08, -1.06, -0.008),
      new THREE.Vector3(-0.012, -1.36, -0.012),
    ]);

    const goldLeftGeo = buildSilkDrapeGeometry(goldLeftCurve, {
      lengthSegments: 128,
      radialSegments: 32,
      widthFn: (u) => {
        const bloom = Math.sin(u * Math.PI * 0.86 + 0.14);
        return THREE.MathUtils.lerp(0.24, 0.014, Math.pow(u, 1.44)) * (0.64 + 0.56 * bloom);
      },
      thicknessFn: (u) => THREE.MathUtils.lerp(0.036, 0.010, u) * (0.78 + 0.30 * Math.sin(u * Math.PI)),
      twistFn: (u) => Math.sin(u * Math.PI * 1.25) * 0.62 - 0.12,
      camberFn: (u) => (1 - u * 0.80) * 0.15,
      foldFn: (u, x) => Math.sin(u * 5.8 + x * 2.1) * 0.062 * (1 - u * 0.72),
    });
    const goldRightGeo = buildSilkDrapeGeometry(goldRightCurve, {
      lengthSegments: 128,
      radialSegments: 32,
      widthFn: (u) => {
        const bloom = Math.sin(u * Math.PI * 0.84 + 0.22);
        return THREE.MathUtils.lerp(0.22, 0.014, Math.pow(u, 1.44)) * (0.62 + 0.54 * bloom);
      },
      thicknessFn: (u) => THREE.MathUtils.lerp(0.034, 0.010, u) * (0.78 + 0.28 * Math.sin(u * Math.PI)),
      twistFn: (u) => -Math.sin(u * Math.PI * 1.32) * 0.56 + 0.18,
      camberFn: (u) => -(1 - u * 0.80) * 0.14,
      foldFn: (u, x) => Math.cos(u * 5.0 - x * 1.8) * 0.056 * (1 - u * 0.72),
    });

    const goldLeftMat = createSatinGoldClothMaterial({
      coreColor: "#C5A35E",
      highlightColor: "#F6E9BE",
      shadowColor: "#2C1E0B",
      phase: 0.0,
      waveAmp: 0.050,
      opacity: 0.96,
    });
    const goldRightMat = createSatinGoldClothMaterial({
      coreColor: "#D6BC80",
      highlightColor: "#FAF1D6",
      shadowColor: "#36250E",
      phase: 1.92,
      waveAmp: 0.044,
      opacity: 0.96,
    });

    // 2. Back Blown Sapphire Glass Drapes (deep volumetric curves below navbar!)
    const glassBackLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.54, 1.72, -0.70),
      new THREE.Vector3(-1.36, 0.96, -0.44),
      new THREE.Vector3(-1.00, 0.06, -0.34),
      new THREE.Vector3(-0.44, -0.82, -0.22),
      new THREE.Vector3(0.0, -1.46, -0.04),
    ]);
    const glassBackRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.50, 1.66, -0.78),
      new THREE.Vector3(1.30, 0.92, -0.50),
      new THREE.Vector3(0.96, 0.02, -0.38),
      new THREE.Vector3(0.44, -0.84, -0.24),
      new THREE.Vector3(0.0, -1.46, -0.04),
    ]);
    const glassBackLeftGeo = buildSilkDrapeGeometry(glassBackLeftCurve, {
      lengthSegments: 112,
      radialSegments: 28,
      widthFn: (u) => THREE.MathUtils.lerp(0.32, 0.04, Math.pow(u, 1.25)) * (0.76 + 0.52 * Math.sin(u * Math.PI)),
      thicknessFn: (u) => 0.022 + 0.026 * Math.sin(u * Math.PI),
      twistFn: (u) => -0.38 + u * 1.12,
      camberFn: (u) => 0.14 * Math.sin(u * Math.PI * 0.92 + 0.1),
      foldFn: (u, x) => Math.sin(u * 4.4 - x * 2.0) * 0.052 * (1 - u * 0.65),
    });
    const glassBackRightGeo = buildSilkDrapeGeometry(glassBackRightCurve, {
      lengthSegments: 112,
      radialSegments: 28,
      widthFn: (u) => THREE.MathUtils.lerp(0.30, 0.04, Math.pow(u, 1.25)) * (0.76 + 0.52 * Math.sin(u * Math.PI)),
      thicknessFn: (u) => 0.022 + 0.026 * Math.sin(u * Math.PI),
      twistFn: (u) => 0.42 - u * 1.08,
      camberFn: (u) => -0.14 * Math.sin(u * Math.PI * 0.92 + 0.1),
      foldFn: (u, x) => Math.cos(u * 4.2 + x * 2.0) * 0.052 * (1 - u * 0.65),
    });

    // 3. Foreground Curling Blown Glass Veils (gracefully crossing IN FRONT of satin gold folds!)
    const glassFrontLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.46, 1.56, 0.18),
      new THREE.Vector3(-1.18, 0.62, 0.42),
      new THREE.Vector3(-0.72, -0.28, 0.48),
      new THREE.Vector3(-0.22, -1.04, 0.24),
      new THREE.Vector3(0.02, -1.46, 0.08),
    ]);
    const glassFrontRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.48, 1.38, 0.22),
      new THREE.Vector3(1.16, 0.44, 0.44),
      new THREE.Vector3(0.68, -0.44, 0.46),
      new THREE.Vector3(0.20, -1.08, 0.22),
      new THREE.Vector3(-0.02, -1.46, 0.08),
    ]);
    const glassFrontLeftGeo = buildSilkDrapeGeometry(glassFrontLeftCurve, {
      lengthSegments: 108,
      radialSegments: 26,
      widthFn: (u) => 0.05 + Math.sin(u * Math.PI * 0.96) * 0.28,
      thicknessFn: (u) => 0.018 + Math.sin(u * Math.PI) * 0.028,
      twistFn: (u) => 0.52 - u * 1.18,
      camberFn: (u) => -0.11 * Math.sin(u * Math.PI),
      foldFn: (u, x) => Math.sin(u * 6.0 + x * 1.8) * 0.032,
    });
    const glassFrontRightGeo = buildSilkDrapeGeometry(glassFrontRightCurve, {
      lengthSegments: 108,
      radialSegments: 26,
      widthFn: (u) => 0.05 + Math.sin(u * Math.PI * 0.96) * 0.26,
      thicknessFn: (u) => 0.018 + Math.sin(u * Math.PI) * 0.026,
      twistFn: (u) => -0.48 + u * 1.12,
      camberFn: (u) => 0.11 * Math.sin(u * Math.PI),
      foldFn: (u, x) => Math.cos(u * 5.6 - x * 1.8) * 0.032,
    });

    const glassBackMat = createBlownGlassSheetMaterial({
      phase: 0.7,
      waveAmp: 0.058,
      tintHex: "#0D4A60",
      opacity: 0,
    });
    const glassFrontMat = createBlownGlassSheetMaterial({
      phase: 2.35,
      waveAmp: 0.048,
      tintHex: "#165C74",
      opacity: 0,
    });

    // Preserved Ch 2 gutter currents & Ch 6 closing arcs (refined fully in Checkpoints 3 & 4!)
    const gutterCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.10, 2.8, -1.5),
      new THREE.Vector3(0.16, 1.0, -1.0),
      new THREE.Vector3(-0.14, -0.9, -1.1),
      new THREE.Vector3(0.08, -2.9, -1.4),
    ]);
    const gutterCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 2.8, -1.8),
      new THREE.Vector3(-0.18, 0.85, -1.3),
      new THREE.Vector3(0.20, -1.1, -1.2),
      new THREE.Vector3(-0.08, -2.9, -1.6),
    ]);
    const gutterGeoA = buildTaperedRibbonGeometry(gutterCurveA, {
      lengthSegments: 84,
      radialSegments: 16,
      widthFn: (u) => 0.045 + Math.sin(u * Math.PI) * 0.095,
      thicknessFn: (u) => 0.028 + Math.sin(u * Math.PI) * 0.042,
      twistFn: (u) => u * 1.4,
    });
    const gutterGeoB = buildTaperedRibbonGeometry(gutterCurveB, {
      lengthSegments: 84,
      radialSegments: 16,
      widthFn: (u) => 0.04 + Math.sin(u * Math.PI) * 0.075,
      thicknessFn: (u) => 0.024 + Math.sin(u * Math.PI) * 0.036,
      twistFn: (u) => -u * 1.2,
    });
    const gutterMatA = createLiquidGoldMaterial({
      coreColor: "#DCB975",
      rimColor: VEYRA_COLORS.goldLight,
      shadowColor: "#5E4720",
      opacity: 0,
      pulseSpeed: 0.12,
      fadeMode: "both",
    });
    const gutterMatB = createGlassArcMaterial();

    const closeLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.8, -0.35, -1.5),
      new THREE.Vector3(-3.8, -1.28, -1.1),
      new THREE.Vector3(-1.85, -1.72, -0.9),
      new THREE.Vector3(-0.2, -1.86, -0.85),
    ]);
    const closeRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(5.8, -0.35, -1.5),
      new THREE.Vector3(3.8, -1.28, -1.1),
      new THREE.Vector3(1.85, -1.72, -0.9),
      new THREE.Vector3(0.2, -1.86, -0.85),
    ]);
    const closeGeoL = buildTaperedRibbonGeometry(closeLeftCurve, {
      lengthSegments: 72,
      radialSegments: 14,
      widthFn: (u) => 0.048 + Math.sin(u * Math.PI) * 0.09,
      thicknessFn: (u) => 0.03 + Math.sin(u * Math.PI) * 0.038,
    });
    const closeGeoR = buildTaperedRibbonGeometry(closeRightCurve, {
      lengthSegments: 72,
      radialSegments: 14,
      widthFn: (u) => 0.048 + Math.sin(u * Math.PI) * 0.09,
      thicknessFn: (u) => 0.03 + Math.sin(u * Math.PI) * 0.038,
    });
    const closeMatL = createLiquidGoldMaterial({
      coreColor: "#DCB975",
      rimColor: VEYRA_COLORS.goldLight,
      shadowColor: "#5E4720",
      opacity: 0,
      pulseSpeed: 0.10,
      fadeMode: "both",
    });
    const closeMatR = createLiquidGoldMaterial({
      coreColor: VEYRA_COLORS.goldLight,
      rimColor: "#FFFDF6",
      shadowColor: "#6B5B2D",
      opacity: 0,
      pulseSpeed: 0.09,
      fadeMode: "both",
    });

    return {
      goldLeftGeo, goldRightGeo, goldLeftMat, goldRightMat,
      glassBackLeftGeo, glassBackRightGeo, glassFrontLeftGeo, glassFrontRightGeo,
      glassBackMat, glassFrontMat,
      gutterGeoA, gutterGeoB, gutterMatA, gutterMatB,
      closeGeoL, closeGeoR, closeMatL, closeMatR,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(assets).forEach((item) => {
        if ("dispose" in item && typeof item.dispose === "function") item.dispose();
      });
    };
  }, [assets]);

  useFrame(({ size, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const nowWall = performance.now();
    const wallDtMs = Math.max(1, nowWall - lastWallRef.current);
    lastWallRef.current = nowWall;

    const ch = sceneStore.chapter;
    const t = sceneStore.sceneTime;
    const f = computeFrustum(size.width, size.height, 36);
    const camZ = camera.position.z;

    // Detect any fresh click/tap ripple pulse so hero drapes shimmer subtly!
    if (sceneStore.rippleCursor !== lastRippleIdRef.current) {
      lastRippleIdRef.current = sceneStore.rippleCursor;
      rippleRef.current = 1.0;
    }
    rippleRef.current = Math.max(0, rippleRef.current - dt * 1.15);

    if (!sceneStore.reducedMotion) {
      assets.goldLeftMat.uniforms.uTime.value = t;
      assets.goldRightMat.uniforms.uTime.value = t;
      assets.glassBackMat.uniforms.uTime.value = t;
      assets.glassFrontMat.uniforms.uTime.value = t;
      assets.gutterMatA.uniforms.uTime.value = t;
      assets.gutterMatB.uniforms.uTime.value = t + 0.4;
      assets.closeMatL.uniforms.uTime.value = t;
      assets.closeMatR.uniforms.uTime.value = t + 0.3;
    }

    const px = sceneStore.reducedMotion ? 0 : sceneStore.pointerX;
    const py = sceneStore.reducedMotion ? 0 : sceneStore.pointerY;
    [assets.goldLeftMat, assets.goldRightMat, assets.glassBackMat, assets.glassFrontMat].forEach((m) => {
      m.uniforms.uPointer.value.set(px, py);
      m.uniforms.uRippleStrength.value = sceneStore.reducedMotion ? 0 : rippleRef.current;
    });

    const isReveal = ch === "reveal";
    const w = sceneStore.weights;
    const onHome = sceneStore.onHome;

    let targetGoldOp = 0;
    let targetGlassBackOp = 0;
    let targetGlassFrontOp = 0;
    let drawGold = 1;
    let drawGlass = 1;
    let wingSpread = 0;
    let bottomFade = 0;

    if (onHome) {
      const heroW = w.hero;
      const convW = w.convergence;
      const closeW = w.closing;
      const isAwakeBeat = ch === "awakening" && heroW > 0.5;
      if (isAwakeBeat) {
        const p = sceneStore.introProgress;
        drawGold = THREE.MathUtils.clamp(0.18 + THREE.MathUtils.smoothstep(p, 0.0, 0.46) * 0.82, 0, 1);
        drawGlass = THREE.MathUtils.clamp(THREE.MathUtils.smoothstep(p, 0.22, 0.64), 0, 1);
        wingSpread = (1 - THREE.MathUtils.smoothstep(p, 0.0, 0.48)) * 0.26;
        targetGoldOp = 1.0 * heroW;
        targetGlassBackOp = THREE.MathUtils.smoothstep(p, 0.14, 0.56) * 0.94 * heroW;
        targetGlassFrontOp = THREE.MathUtils.smoothstep(p, 0.28, 0.68) * 0.88 * heroW;
      } else {
        drawGold = 1;
        drawGlass = 1;
        const hc = Math.min(1, heroW + convW);
        // STRICT mutual exclusion: 0 during Audience, Ivory, Card Studio, and behind Footer!
        wingSpread = convW * 0.08 + closeW * 0.34;
        targetGoldOp = hc + closeW * 0.44;
        targetGlassBackOp = hc * 0.94 + closeW * 0.52;
        targetGlassFrontOp = hc * 0.88 + closeW * 0.34;
        bottomFade = closeW > 0.02 && hc < 0.05 ? 1 : 0;
      }
      // Hard zero when Audience / Card Studio owns the stage or footer takes over
      if (w.audience > 0.08 || w.showcase > 0.08 || w.footerExit > 0.88) {
        targetGoldOp = 0;
        targetGlassBackOp = 0;
        targetGlassFrontOp = 0;
      }
    } else if (isReveal) {
      const rt = sceneStore.revealElapsed;
      drawGold = THREE.MathUtils.smoothstep(rt, 0.06, 1.32);
      drawGlass = THREE.MathUtils.smoothstep(rt, 0.18, 1.40);
      const env = THREE.MathUtils.smoothstep(rt, 0.05, 0.24) * (1 - THREE.MathUtils.smoothstep(rt, 1.48, 2.02));
      targetGoldOp = env;
      targetGlassBackOp = env * 0.78;
      targetGlassFrontOp = env * 0.72;
    }

    assets.goldLeftMat.uniforms.uBottomFade.value = bottomFade;
    assets.goldRightMat.uniforms.uBottomFade.value = bottomFade;
    assets.glassBackMat.uniforms.uBottomFade.value = bottomFade;
    assets.glassFrontMat.uniforms.uBottomFade.value = bottomFade;

    const fadeHalf = targetGoldOp === 0 ? 45 : 95;
    const goldOp = wallClockFade(assets.goldLeftMat.uniforms.uOpacity.value, targetGoldOp, wallDtMs, fadeHalf);
    const gbOp = wallClockFade(assets.glassBackMat.uniforms.uOpacity.value, targetGlassBackOp, wallDtMs, fadeHalf);
    const gfOp = wallClockFade(assets.glassFrontMat.uniforms.uOpacity.value, targetGlassFrontOp, wallDtMs, fadeHalf);

    // Clamp exact zero so zero ghost pixels ever linger behind Ch 3 or Footer!
    assets.goldLeftMat.uniforms.uOpacity.value = goldOp < 0.02 ? 0 : goldOp;
    assets.goldRightMat.uniforms.uOpacity.value = goldOp < 0.02 ? 0 : goldOp;
    assets.goldLeftMat.uniforms.uDrawProgress.value = drawGold;
    assets.goldRightMat.uniforms.uDrawProgress.value = drawGold;

    assets.glassBackMat.uniforms.uOpacity.value = gbOp < 0.02 ? 0 : gbOp;
    assets.glassFrontMat.uniforms.uOpacity.value = gfOp < 0.02 ? 0 : gfOp;
    assets.glassBackMat.uniforms.uDrawProgress.value = drawGlass;
    assets.glassFrontMat.uniforms.uDrawProgress.value = drawGlass;

    // Subtle organic asymmetric breathing drift between left & right wings
    if (leftWingRef.current && rightWingRef.current) {
      const asymL = sceneStore.reducedMotion ? 0 : Math.sin(t * 0.58) * 0.025;
      const asymR = sceneStore.reducedMotion ? 0 : Math.cos(t * 0.44 + 0.9) * 0.022;
      leftWingRef.current.position.x = -wingSpread + asymL;
      rightWingRef.current.position.x = wingSpread + asymR;
      leftWingRef.current.position.y = sceneStore.reducedMotion ? 0 : Math.sin(t * 0.42) * 0.03;
      rightWingRef.current.position.y = sceneStore.reducedMotion ? 0 : Math.cos(t * 0.52 + 1.2) * 0.026;
      leftWingRef.current.rotation.z = wingSpread * 0.08 + asymL * 0.35;
      rightWingRef.current.rotation.z = -wingSpread * 0.08 + asymR * 0.35;
    }

    const root = rootRef.current;
    if (root) {
      const prevVis = root.visible;
      root.visible =
        assets.goldLeftMat.uniforms.uOpacity.value > 0 ||
        assets.glassBackMat.uniforms.uOpacity.value > 0 ||
        assets.glassFrontMat.uniforms.uOpacity.value > 0;
      if (root.visible) {
        const heroPlace = getHeroPlacement(f, camZ);
        let targetX = heroPlace.x;
        let targetY = heroPlace.y + (f.profile === "desktop" ? -0.14 : f.profile === "mobilePortrait" ? -0.06 : -0.08);
        let targetZ = heroPlace.z;
        let targetScale = heroPlace.scale * (f.profile === "desktop" ? 0.96 : f.profile === "mobilePortrait" ? 0.96 : 0.90);
        let targetYaw = (f.profile === "desktop" ? -0.18 : 0) + px * 0.18;

        if (isReveal) {
          targetX = 0;
          targetY = 0.14;
          targetZ = 0;
          targetScale = f.profile === "mobilePortrait" ? 0.50 : 0.86;
          targetYaw = px * 0.12;
        } else if (onHome) {
          const isClosingMode = w.closing > 0.04 && w.hero + w.convergence < 0.06;
          if (isClosingMode) {
            targetX = 0;
            targetY = 0.28;
            targetZ = -2.35;
            targetScale = f.profile === "mobilePortrait" ? 0.62 : 0.90;
            targetYaw = px * 0.10;
          } else {
            // Centered strictly inside the wide empty Ch 2 center gutter (zero overlap on left H2 OR right VEYRA!)
            const hcSum = w.hero + w.convergence;
            const convMix = hcSum > 0.001 ? w.convergence / hcSum : 0;
            const convX = f.profile === "desktop" ? -0.14 : f.profile === "mobilePortrait" ? 0.98 : 0;
            targetX = THREE.MathUtils.lerp(targetX, convX, convMix);
            targetZ = THREE.MathUtils.lerp(targetZ, -1.05, convMix);
            targetScale = THREE.MathUtils.lerp(targetScale, targetScale * 0.60, convMix);
            targetYaw = targetYaw + convMix * 0.24;
          }
        }

        const breathe = sceneStore.reducedMotion ? 0 : Math.sin(t * 0.68) * 0.028;
        const pitch = -py * 0.065;
        const kPos = 1 - Math.exp(-4.6 * dt);

        if (!prevVis) {
          root.position.set(targetX, targetY + breathe, targetZ);
          root.scale.setScalar(targetScale);
          root.rotation.set(pitch, targetYaw, 0);
        } else {
          root.position.x = THREE.MathUtils.lerp(root.position.x, targetX, kPos);
          root.position.y = THREE.MathUtils.lerp(root.position.y, targetY + breathe, kPos);
          root.position.z = THREE.MathUtils.lerp(root.position.z, targetZ, kPos);
          root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, targetScale, kPos));
          root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetYaw, kPos);
          root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, pitch, kPos);
        }

        // Project exact world-space gold V convergence tip (0, -1.36, 0) to CSS so
        // letter "Y" in VEYRA stays pixel-centered directly beneath the 3D apex!
        if (onHome && (ch === "awakening" || ch === "hero")) {
          const el = document.getElementById("veyra-intro-wordmark");
          if (el) {
            root.updateMatrixWorld();
            apexProjRef.current.set(0, -1.36, 0).applyMatrix4(root.matrixWorld).project(camera);
            const xPct = THREE.MathUtils.clamp((apexProjRef.current.x * 0.5 + 0.5) * 100, 18, 84);
            el.style.setProperty("--veyra-apex-x", `${xPct.toFixed(2)}%`);
          }
        }
      }
    }

    // Legacy auxiliary tubes retired cleanly during continuous HeroSculptureV4 transform
    if (gutterRef.current) gutterRef.current.visible = false;
    if (closingRef.current) closingRef.current.visible = false;
  });

  return (
    <>
      <group ref={rootRef} position={[2.0, -0.14, 0]} visible={true}>
        {/* Layer 1: Deep smoked-sapphire blown glass drapes */}
        <group ref={leftWingRef}>
          <mesh frustumCulled={false} renderOrder={1} geometry={assets.glassBackLeftGeo} material={assets.glassBackMat} />
          <mesh frustumCulled={false} renderOrder={2} geometry={assets.goldLeftGeo} material={assets.goldLeftMat} />
          <mesh frustumCulled={false} renderOrder={3} geometry={assets.glassFrontLeftGeo} material={assets.glassFrontMat} />
        </group>

        <group ref={rightWingRef}>
          <mesh frustumCulled={false} renderOrder={1} geometry={assets.glassBackRightGeo} material={assets.glassBackMat} />
          <mesh frustumCulled={false} renderOrder={2} geometry={assets.goldRightGeo} material={assets.goldRightMat} />
          <mesh frustumCulled={false} renderOrder={3} geometry={assets.glassFrontRightGeo} material={assets.glassFrontMat} />
        </group>
      </group>

      <group ref={gutterRef} visible={false}>
        <mesh geometry={assets.gutterGeoA} material={assets.gutterMatA} />
        <mesh geometry={assets.gutterGeoB} material={assets.gutterMatB} />
      </group>

      <group ref={closingRef} visible={false}>
        <mesh geometry={assets.closeGeoL} material={assets.closeMatL} />
        <mesh geometry={assets.closeGeoR} material={assets.closeMatR} />
      </group>
    </>
  );
}
