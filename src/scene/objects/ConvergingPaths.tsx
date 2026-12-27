"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { sceneStore } from "../scene-store";
import { createLiquidGoldMaterial } from "../shaders/liquidGoldShader";
import { createPourScrollMaterial } from "../shaders/pourShader";

/**
 * VEYRA V2 — Signature Converging Liquid Gold Streams (LG-05) + Pour Scroll River
 * Fixes V1 path defect: streams curve smoothly INTO the V emblem's top bevels in Z-depth
 * (behind/aligned with the emblem legs instead of slicing flatly across their front face!),
 * then transform seamlessly into the flowing Pour Scroll river across Ch 2–6.
 */
export function ConvergingPaths() {
  const groupRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);
  const envArcRef = useRef<THREE.Mesh>(null);
  const pourRef = useRef<THREE.Mesh>(null);

  const assets = useMemo(() => {
    // Graceful organic S-entry curving cleanly below header pill into V emblem upper legs
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.9, 2.32, -2.5),
      new THREE.Vector3(-2.65, 1.55, -0.92),
      new THREE.Vector3(-1.25, 0.85, -0.25),
      new THREE.Vector3(-0.08, -0.98, -0.18),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.9, 2.32, -2.28),
      new THREE.Vector3(2.65, 1.55, -0.92),
      new THREE.Vector3(1.25, 0.85, -0.25),
      new THREE.Vector3(0.08, -0.98, -0.18),
    ]);
    // Deep-teal + ivory surrounding spatial arc
    const envCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.4, -1.6, -3.6),
      new THREE.Vector3(-2.6, 1.5, -2.9),
      new THREE.Vector3(2.8, -1.0, -2.5),
      new THREE.Vector3(7.6, 2.1, -3.8),
    ]);
    // Continuous diagonal Pour Scroll river for Ch 2 -> Ch 6
    const pourCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.2, 2.4, -2.6),
      new THREE.Vector3(-1.6, 0.9, -2.0),
      new THREE.Vector3(1.8, -0.35, -1.8),
      new THREE.Vector3(-1.4, -1.8, -2.2),
      new THREE.Vector3(2.4, -3.0, -2.8),
    ]);

    const leftGeo = new THREE.TubeGeometry(leftCurve, 108, 0.044, 16, false);
    const rightGeo = new THREE.TubeGeometry(rightCurve, 108, 0.040, 16, false);
    const envGeo = new THREE.TubeGeometry(envCurve, 96, 0.022, 10, false);
    const pourGeo = new THREE.TubeGeometry(pourCurve, 128, 0.068, 16, false);

    // Distinct approved gold tones (DEC-003)
    const leftMat = createLiquidGoldMaterial({
      coreColor: VEYRA_COLORS.gold,
      rimColor: VEYRA_COLORS.goldLight,
      opacity: 1,
      tipIntensity: 1.05,
      pulseSpeed: 0.25,
    });
    const rightMat = createLiquidGoldMaterial({
      coreColor: VEYRA_COLORS.goldLight,
      rimColor: VEYRA_COLORS.ivory,
      opacity: 1,
      tipIntensity: 0.92,
      pulseSpeed: 0.21,
    });
    const envMat = createLiquidGoldMaterial({
      coreColor: VEYRA_COLORS.tealRim,
      rimColor: VEYRA_COLORS.ivory,
      opacity: 0.42,
      tipIntensity: 0.3,
      pulseSpeed: 0.14,
    });
    const pourMat = createPourScrollMaterial({
      goldColor: VEYRA_COLORS.gold,
      tealColor: VEYRA_COLORS.tealRim,
      ivoryColor: VEYRA_COLORS.ivory,
    });

    return { leftGeo, rightGeo, envGeo, pourGeo, leftMat, rightMat, envMat, pourMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.leftGeo.dispose();
      assets.rightGeo.dispose();
      assets.envGeo.dispose();
      assets.pourGeo.dispose();
      assets.leftMat.dispose();
      assets.rightMat.dispose();
      assets.envMat.dispose();
      assets.pourMat.dispose();
    };
  }, [assets]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = sceneStore.sceneTime;
    const ch = sceneStore.chapter;
    const k = 1 - Math.exp(-5.0 * dt);

    if (!sceneStore.reducedMotion) {
      assets.leftMat.uniforms.uTime.value = t;
      assets.rightMat.uniforms.uTime.value = t + 0.42;
      assets.envMat.uniforms.uTime.value = t * 0.72;
      assets.pourMat.uniforms.uTime.value = t;
      assets.pourMat.uniforms.uScrollVel.value = sceneStore.scrollVelocity * 0.45;
    }

    let draw = 1;
    let mainOpacity = 0.72;
    let envOpacity = 0.34;
    let spreadX = 0;
    let groupX = 0;
    let groupY = 0.22;
    let groupZ = 0;
    let pourOp = 0;
    let pourFill = 0;

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      // Visible from very early beat (0.05 -> 0.56) so Awakening never looks empty!
      draw = THREE.MathUtils.clamp(0.14 + THREE.MathUtils.smoothstep(p, 0.0, 0.56) * 0.86, 0, 1);
      mainOpacity = 0.96 - THREE.MathUtils.smoothstep(p, 0.64, 0.92) * 0.48;
      envOpacity = 0.38;
      groupX = 0;
      groupY = 0.32;
      groupZ = -0.35;
    } else if (ch === "hero") {
      draw = 1;
      mainOpacity = 0.28;
      envOpacity = 0.30;
      groupX = 1.78;
      groupY = 0.12;
      groupZ = -1.15;
    } else if (ch === "convergence") {
      const cp = sceneStore.convergenceProgress;
      spreadX = Math.sin(cp * Math.PI) * 1.45;
      draw = 1;
      mainOpacity = 0.48;
      envOpacity = 0.28;
      groupX = 0;
      groupY = 0.15;
      groupZ = -2.2;
      pourOp = 0.68;
      pourFill = THREE.MathUtils.clamp(cp * 0.72 + 0.18, 0, 1);
    } else if (ch === "audience") {
      mainOpacity = 0.12;
      envOpacity = 0.20;
      spreadX = 2.85;
      groupZ = -3.0;
      pourOp = 0.42;
      pourFill = 0.78;
    } else if (ch === "journey") {
      mainOpacity = 0.08;
      envOpacity = 0.18;
      pourOp = 0.52 * (1 - sceneStore.ivoryBlend * 0.42);
      pourFill = THREE.MathUtils.clamp(0.45 + sceneStore.journeyProgress * 0.55, 0, 1);
      groupZ = -2.8;
    } else if (ch === "showcase" || ch === "myCard") {
      mainOpacity = 0;
      envOpacity = 0.10;
      pourOp = 0;
      spreadX = 3.2;
      groupZ = -3.8;
    } else if (ch === "closing") {
      mainOpacity = 0.58;
      envOpacity = 0.30;
      spreadX = 0.85;
      groupY = -0.35;
      groupZ = -1.8;
      pourOp = 0.38;
      pourFill = 1.0;
    } else if (ch === "join") {
      draw = 1;
      mainOpacity = 0.38;
      envOpacity = 0.24;
      // Frame the rounded LG-02 wizard gracefully from both sides
      spreadX = THREE.MathUtils.lerp(2.6, 0.9, sceneStore.joinProgress);
      groupY = -0.1;
      groupZ = -2.4;
    } else if (ch === "verify") {
      draw = 1;
      const pulse = sceneStore.reducedMotion ? 0.4 : 0.34 + Math.sin(t * 1.4) * 0.1;
      mainOpacity = pulse;
      envOpacity = 0.26;
      spreadX = 1.45;
      groupZ = -2.2;
    } else if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      draw = THREE.MathUtils.smoothstep(rt, 0.12, 1.32);
      mainOpacity =
        THREE.MathUtils.smoothstep(rt, 0.08, 0.28) *
        (1 - THREE.MathUtils.smoothstep(rt, 1.55, 2.25));
      envOpacity = 0.42 * (1 - THREE.MathUtils.smoothstep(rt, 1.8, 2.6) * 0.65);
      groupX = 0;
      groupY = 0.14;
      groupZ = -0.25;
    } else if (ch === "complete") {
      mainOpacity = 0.20;
      envOpacity = 0.16;
      spreadX = 2.05;
      groupZ = -3.0;
    }

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && ch === "hero") {
      groupX = 0;
      groupY = 2.12;
      groupZ = -1.65;
    }
    if (isMobile && ch === "convergence") {
      mainOpacity *= 0.34;
      pourOp *= 0.34;
    }

    const kFast = 1 - Math.exp(-10 * dt);
    assets.leftMat.uniforms.uDrawProgress.value =
      ch === "reveal" || ch === "awakening"
        ? draw
        : THREE.MathUtils.lerp(assets.leftMat.uniforms.uDrawProgress.value, draw, kFast);
    assets.rightMat.uniforms.uDrawProgress.value = assets.leftMat.uniforms.uDrawProgress.value;
    assets.leftMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      assets.leftMat.uniforms.uOpacity.value,
      mainOpacity,
      mainOpacity === 0 ? kFast : k
    );
    assets.rightMat.uniforms.uOpacity.value = assets.leftMat.uniforms.uOpacity.value;
    assets.envMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      assets.envMat.uniforms.uOpacity.value,
      envOpacity,
      k
    );
    assets.pourMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      assets.pourMat.uniforms.uOpacity.value,
      pourOp,
      k
    );
    assets.pourMat.uniforms.uPourProgress.value = THREE.MathUtils.lerp(
      assets.pourMat.uniforms.uPourProgress.value,
      pourFill,
      kFast
    );

    if (leftRef.current && rightRef.current) {
      const vis = assets.leftMat.uniforms.uOpacity.value > 0.015;
      leftRef.current.visible = vis;
      rightRef.current.visible = vis;
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -spreadX, k);
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, spreadX, k);
      const tilt = ch === "convergence" ? sceneStore.convergenceProgress * 0.22 : 0;
      leftRef.current.rotation.z = THREE.MathUtils.lerp(leftRef.current.rotation.z, tilt, k);
      rightRef.current.rotation.z = THREE.MathUtils.lerp(rightRef.current.rotation.z, -tilt, k);
    }

    if (pourRef.current) {
      pourRef.current.visible = assets.pourMat.uniforms.uOpacity.value > 0.015;
    }

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, groupX, k);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, groupY, k);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, groupZ, k);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        sceneStore.pointerX * 0.07,
        k
      );
    }

    if (envArcRef.current && !sceneStore.reducedMotion) {
      envArcRef.current.rotation.z = Math.sin(t * 0.14) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={leftRef} geometry={assets.leftGeo} material={assets.leftMat} />
      <mesh ref={rightRef} geometry={assets.rightGeo} material={assets.rightMat} />
      <mesh ref={envArcRef} geometry={assets.envGeo} material={assets.envMat} />
      <mesh ref={pourRef} geometry={assets.pourGeo} material={assets.pourMat} visible={false} />
    </group>
  );
}
