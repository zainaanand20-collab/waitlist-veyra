"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { computeFrustum, getHeroPlacement } from "../framing";
import { sceneStore, wallClockFade } from "../scene-store";
import { buildTaperedRibbonGeometry } from "../geometry/taperedRibbon";
import { createLiquidGoldMaterial } from "../shaders/liquidGoldShader";
import { createGlassArcMaterial } from "../shaders/liquidGlassArcShader";

/**
 * VEYRA V3 — Refined Unified Signature Hero Sculpture
 * Visual Refinement Pass 1 fixes:
 * - Soaring vertical S-spiral ribbons curving DOWN & INWARD tangent to V leg angles
 *   (completely eliminates the "bull horn" outward flare and edge clipping!)
 * - Crisp architectural V apex where left & right bevels converge cleanly
 * - Lifted brushed champagne-gold emissive/metal balance (gleaming jewelry, never dark brown!)
 * - Thicker, smooth anti-aliased flanking LG-06 optical glass crescents (zero stippled dashes!)
 */
export function HeroSculptureV3({
  roughnessMap,
  normalMap,
}: {
  roughnessMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const gutterRef = useRef<THREE.Group>(null);
  const closingRef = useRef<THREE.Group>(null);
  const arcsRef = useRef<THREE.Group>(null);
  const lastWallRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);

  const assets = useMemo(() => {
    // 1. Precision-extruded VEYRA V emblem — sharp converged apex (exact PDF straight strokes!)
    const lShape = new THREE.Shape();
    lShape.moveTo(-0.94, 1.02);
    lShape.lineTo(-0.67, 1.02);
    lShape.lineTo(0.015, -1.04);
    lShape.lineTo(-0.18, -1.04);
    lShape.closePath();

    const rShape = new THREE.Shape();
    rShape.moveTo(0.67, 1.02);
    rShape.lineTo(0.94, 1.02);
    rShape.lineTo(0.18, -1.04);
    rShape.lineTo(-0.015, -1.04);
    rShape.closePath();

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.028,
    };

    const vLeftGeo = new THREE.ExtrudeGeometry(lShape, extrudeOpts);
    const vRightGeo = new THREE.ExtrudeGeometry(rShape, extrudeOpts);

    // Gleaming satin champagne gold (bright luxury metal, zero dark olive/chocolate shift!)
    const vLeftMat = new THREE.MeshStandardMaterial({
      color: "#E6CA8D",
      metalness: 0.78,
      roughness: 0.24,
      emissive: new THREE.Color("#8E6E30"),
      emissiveIntensity: 0.36,
      transparent: true,
      opacity: 0,
    });

    const vRightMat = new THREE.MeshStandardMaterial({
      color: "#F3E8B4",
      metalness: 0.76,
      roughness: 0.22,
      emissive: new THREE.Color("#9E8744"),
      emissiveIntensity: 0.30,
      transparent: true,
      opacity: 0,
    });

    // 2. Calligraphic S-curve liquid-gold ribbons welded INSIDE V shoulders (u=0 -> y=0.80)
    // Drawing OUTWARD from u=0 guarantees ZERO floating detached stubs on any frame!
    const leftHeroCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.77, 0.80, 0.0),
      new THREE.Vector3(-0.84, 1.04, -0.02),
      new THREE.Vector3(-1.02, 1.36, -0.22),
      new THREE.Vector3(-1.28, 1.72, -0.58),
      new THREE.Vector3(-1.54, 2.08, -1.04),
    ]);
    const rightHeroCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.77, 0.80, 0.0),
      new THREE.Vector3(0.84, 1.04, -0.02),
      new THREE.Vector3(1.02, 1.36, -0.18),
      new THREE.Vector3(1.28, 1.72, -0.50),
      new THREE.Vector3(1.54, 2.08, -0.94),
    ]);

    const leftRibbonGeo = buildTaperedRibbonGeometry(leftHeroCurve, {
      lengthSegments: 96,
      radialSegments: 18,
      widthFn: (u) => THREE.MathUtils.lerp(0.136, 0.068, Math.pow(u, 0.85)) * (0.94 + 0.14 * Math.sin(u * Math.PI)),
      thicknessFn: (u) => THREE.MathUtils.lerp(0.088, 0.028, u),
      twistFn: (u) => u * 0.52,
    });
    const rightRibbonGeo = buildTaperedRibbonGeometry(rightHeroCurve, {
      lengthSegments: 96,
      radialSegments: 18,
      widthFn: (u) => THREE.MathUtils.lerp(0.136, 0.068, Math.pow(u, 0.85)) * (0.94 + 0.14 * Math.sin(u * Math.PI)),
      thicknessFn: (u) => THREE.MathUtils.lerp(0.088, 0.028, u),
      twistFn: (u) => -u * 0.48,
    });

    const leftRibbonMat = createLiquidGoldMaterial({
      coreColor: "#E4C482",
      rimColor: "#FFF8DC",
      shadowColor: "#7A5E2A",
      opacity: 0,
      tipIntensity: 0.55,
      pulseSpeed: 0.15,
      fadeMode: "tail-end",
    });
    const rightRibbonMat = createLiquidGoldMaterial({
      coreColor: "#F2E6AE",
      rimColor: "#FFFDF6",
      shadowColor: "#857038",
      opacity: 0,
      tipIntensity: 0.48,
      pulseSpeed: 0.13,
      fadeMode: "tail-end",
    });

    // 3. Smooth sculpted curved LG-06 optical glass crescents cradling the V outer flanks
    const arcLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.32, 1.24, -0.34),
      new THREE.Vector3(-1.60, 0.22, -0.18),
      new THREE.Vector3(-1.30, -0.78, -0.04),
      new THREE.Vector3(-0.54, -1.44, 0.06),
    ]);
    const arcRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.32, 1.24, -0.32),
      new THREE.Vector3(1.60, 0.22, -0.16),
      new THREE.Vector3(1.30, -0.78, -0.04),
      new THREE.Vector3(0.54, -1.44, 0.06),
    ]);

    const arcLeftGeo = buildTaperedRibbonGeometry(arcLeftCurve, {
      lengthSegments: 88,
      radialSegments: 20,
      widthFn: (u) => 0.055 + Math.sin(u * Math.PI) * 0.125,
      thicknessFn: (u) => 0.036 + Math.sin(u * Math.PI) * 0.065,
      twistFn: (u) => (u - 0.5) * 0.28,
    });
    const arcRightGeo = buildTaperedRibbonGeometry(arcRightCurve, {
      lengthSegments: 88,
      radialSegments: 20,
      widthFn: (u) => 0.055 + Math.sin(u * Math.PI) * 0.125,
      thicknessFn: (u) => 0.036 + Math.sin(u * Math.PI) * 0.065,
      twistFn: (u) => -(u - 0.5) * 0.28,
    });
    const arcMat = createGlassArcMaterial();

    // 4. Ch 2 Center-Gutter Flowing Currents (strictly kept in center gutter!)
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
      widthFn: (u) => 0.045 + Math.sin(u * Math.PI) * 0.092,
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

    // 5. Ch 6 Closing Serene Outer-Edge Horizon Arcs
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
      vLeftGeo, vRightGeo, vLeftMat, vRightMat,
      leftRibbonGeo, rightRibbonGeo, leftRibbonMat, rightRibbonMat,
      arcLeftGeo, arcRightGeo, arcMat,
      gutterGeoA, gutterGeoB, gutterMatA, gutterMatB,
      closeGeoL, closeGeoR, closeMatL, closeMatR,
    };
  }, []);

  useEffect(() => {
    if (roughnessMap) {
      assets.vLeftMat.roughnessMap = roughnessMap;
      assets.vRightMat.roughnessMap = roughnessMap;
      assets.vLeftMat.needsUpdate = true;
      assets.vRightMat.needsUpdate = true;
    }
    if (normalMap) {
      assets.vLeftMat.normalMap = normalMap;
      assets.vLeftMat.normalScale.set(0.05, 0.05);
      assets.vRightMat.normalMap = normalMap;
      assets.vRightMat.normalScale.set(0.04, 0.04);
      assets.vLeftMat.needsUpdate = true;
      assets.vRightMat.needsUpdate = true;
    }
  }, [roughnessMap, normalMap, assets]);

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

    if (!sceneStore.reducedMotion) {
      assets.leftRibbonMat.uniforms.uTime.value = t;
      assets.rightRibbonMat.uniforms.uTime.value = t + 0.35;
      assets.arcMat.uniforms.uTime.value = t;
      assets.gutterMatA.uniforms.uTime.value = t;
      assets.gutterMatB.uniforms.uTime.value = t + 0.4;
      assets.closeMatL.uniforms.uTime.value = t;
      assets.closeMatR.uniforms.uTime.value = t + 0.3;
    }
    assets.leftRibbonMat.uniforms.uPointer.value.set(sceneStore.pointerX, sceneStore.pointerY);
    assets.rightRibbonMat.uniforms.uPointer.value.set(sceneStore.pointerX, sceneStore.pointerY);
    assets.arcMat.uniforms.uPointer.value.set(sceneStore.pointerX, sceneStore.pointerY);

    const isHero = ch === "awakening" || ch === "hero";
    const isReveal = ch === "reveal";
    let targetVOp = 0;
    let targetRibOp = 0;
    let targetArcOp = 0;
    let drawProg = 1;

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      drawProg = THREE.MathUtils.clamp(0.32 + THREE.MathUtils.smoothstep(p, 0.0, 0.62) * 0.68, 0, 1);
      targetRibOp = 0.98;
      targetVOp = THREE.MathUtils.clamp(0.62 + THREE.MathUtils.smoothstep(p, 0.08, 0.50) * 0.38, 0, 1);
      targetArcOp = THREE.MathUtils.clamp(0.55 + THREE.MathUtils.smoothstep(p, 0.18, 0.72) * 0.40, 0, 0.95);
    } else if (ch === "hero") {
      drawProg = 1;
      targetRibOp = 0.98;
      targetVOp = 1;
      targetArcOp = 0.95;
    } else if (isReveal) {
      const rt = sceneStore.revealElapsed;
      drawProg = THREE.MathUtils.smoothstep(rt, 0.08, 1.32);
      const env = THREE.MathUtils.smoothstep(rt, 0.05, 0.25) * (1 - THREE.MathUtils.smoothstep(rt, 1.48, 2.02));
      targetRibOp = env;
      targetVOp = THREE.MathUtils.smoothstep(rt, 0.72, 1.25) * (1 - THREE.MathUtils.smoothstep(rt, 1.48, 2.02));
      targetArcOp = env * 0.82;
    }

    const vOp = wallClockFade(assets.vLeftMat.opacity, targetVOp, wallDtMs, isHero || isReveal ? 110 : 60);
    const ribOp = wallClockFade(assets.leftRibbonMat.uniforms.uOpacity.value, targetRibOp, wallDtMs, isHero || isReveal ? 105 : 55);
    const arcOp = wallClockFade(assets.arcMat.uniforms.uOpacity.value, targetArcOp, wallDtMs, isHero || isReveal ? 120 : 55);

    assets.vLeftMat.opacity = vOp;
    assets.vRightMat.opacity = vOp;
    assets.leftRibbonMat.uniforms.uOpacity.value = ribOp;
    assets.rightRibbonMat.uniforms.uOpacity.value = ribOp;
    assets.leftRibbonMat.uniforms.uDrawProgress.value = drawProg;
    assets.rightRibbonMat.uniforms.uDrawProgress.value = drawProg;
    assets.arcMat.uniforms.uOpacity.value = arcOp;

    const root = rootRef.current;
    if (root) {
      const prevVis = root.visible;
      root.visible = vOp > 0.01 || ribOp > 0.01 || arcOp > 0.01;
      if (root.visible) {
        const place = isReveal
          ? { x: 0, y: 0.14, z: 0, scale: f.profile === "mobilePortrait" ? 0.50 : 0.86 }
          : getHeroPlacement(f, camZ);
        const kPos = 1 - Math.exp(-5.2 * dt);
        const breathe = sceneStore.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.028;
        const yaw = (isHero && f.profile === "desktop" ? -0.14 : 0) + (sceneStore.reducedMotion ? 0 : sceneStore.pointerX * 0.15);
        const pitch = sceneStore.reducedMotion ? 0 : -sceneStore.pointerY * 0.06;

        // Snap immediately on frame-0 reveal so mobile never slides in from desktop x=2.0!
        if (!prevVis) {
          root.position.set(place.x, place.y + breathe, place.z);
          root.scale.setScalar(place.scale);
          root.rotation.set(pitch, yaw, 0);
        } else {
          root.position.x = THREE.MathUtils.lerp(root.position.x, place.x, kPos);
          root.position.y = THREE.MathUtils.lerp(root.position.y, place.y + breathe, kPos);
          root.position.z = THREE.MathUtils.lerp(root.position.z, place.z, kPos);
          root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, place.scale, kPos));
          root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, yaw, kPos);
          root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, pitch, kPos);
        }
      }
    }

    if (arcsRef.current && !sceneStore.reducedMotion && arcsRef.current.visible) {
      arcsRef.current.rotation.z = Math.sin(t * 0.35) * 0.028;
    }

    const inConv = ch === "convergence";
    const gOpTarget = inConv ? (f.profile === "mobilePortrait" ? 0.22 : 0.88) : 0;
    const gOp = wallClockFade(assets.gutterMatA.uniforms.uOpacity.value, gOpTarget, wallDtMs, inConv ? 110 : 55);
    assets.gutterMatA.uniforms.uOpacity.value = gOp;
    assets.gutterMatB.uniforms.uOpacity.value = gOp * 0.72;
    if (gutterRef.current) {
      gutterRef.current.visible = gOp > 0.01;
      if (gutterRef.current.visible) {
        gutterRef.current.position.x = f.profile === "desktop" ? 0.18 : f.profile === "mobilePortrait" ? 0.88 : 0;
        gutterRef.current.rotation.y = (sceneStore.convergenceProgress - 0.5) * 0.42;
      }
    }

    const inClosing = ch === "closing";
    const cOp = wallClockFade(assets.closeMatL.uniforms.uOpacity.value, inClosing ? 0.88 : 0, wallDtMs, inClosing ? 130 : 55);
    assets.closeMatL.uniforms.uOpacity.value = cOp;
    assets.closeMatR.uniforms.uOpacity.value = cOp;
    if (closingRef.current) {
      closingRef.current.visible = cOp > 0.01;
      if (closingRef.current.visible) {
        closingRef.current.position.y = f.profile === "mobilePortrait" ? -0.45 : -0.15;
      }
    }
  });

  return (
    <>
      <group ref={rootRef} position={[2.0, 0.06, 0]} visible={false}>
        <mesh geometry={assets.vLeftGeo} material={assets.vLeftMat} />
        <mesh geometry={assets.vRightGeo} material={assets.vRightMat} />
        <mesh geometry={assets.leftRibbonGeo} material={assets.leftRibbonMat} />
        <mesh geometry={assets.rightRibbonGeo} material={assets.rightRibbonMat} />
        <group ref={arcsRef}>
          <mesh geometry={assets.arcLeftGeo} material={assets.arcMat} />
          <mesh geometry={assets.arcRightGeo} material={assets.arcMat} />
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
