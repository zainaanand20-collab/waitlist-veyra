"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { sceneStore } from "../scene-store";
import { createPathShaderMaterial } from "../shaders/pathShader";

/**
 * VEYRA's signature narrative motif (updated per owner approval, DEC-003):
 * - Opening & Reveal: TWO DISTINCT GOLDEN PATHS (#C9A96B warm gold + #EBE0A0 light gold)
 *   converging through genuine 3D space into the V emblem vertex.
 * - Surrounding environment: subtle architectural Deep Teal (#1F4A5A) & Ivory (#F4EFE3) orbital arc.
 * - Chapter 2 (Convergence): paths gracefully pull apart wide and reconnect as user scrolls,
 *   accompanied by 3 sleek architectural milestone planes synced to PDF Steps 01–03.
 */
export function ConvergingPaths() {
  const groupRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);
  const envArcRef = useRef<THREE.Mesh>(null);
  const milestonesRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.8, 3.0, -2.0),
      new THREE.Vector3(-2.6, 2.0, -0.35),
      new THREE.Vector3(-1.15, 0.78, 0.05),
      new THREE.Vector3(-0.08, -0.92, 0.0),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.8, 3.0, -1.6),
      new THREE.Vector3(2.6, 2.0, -0.35),
      new THREE.Vector3(1.15, 0.78, 0.05),
      new THREE.Vector3(0.08, -0.92, 0.0),
    ]);
    const envCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.0, -1.8, -3.5),
      new THREE.Vector3(-2.4, 1.4, -2.8),
      new THREE.Vector3(2.8, -1.1, -2.3),
      new THREE.Vector3(7.2, 2.2, -3.8),
    ]);

    const leftGeo = new THREE.TubeGeometry(leftCurve, 96, 0.046, 16, false);
    const rightGeo = new THREE.TubeGeometry(rightCurve, 96, 0.042, 16, false);
    const envGeo = new THREE.TubeGeometry(envCurve, 96, 0.022, 10, false);

    // Distinct approved gold tones (DEC-003)
    const leftMat = createPathShaderMaterial({
      coreColor: VEYRA_COLORS.gold,
      rimColor: VEYRA_COLORS.goldLight,
      opacity: 1,
      tipIntensity: 1.5,
    });
    const rightMat = createPathShaderMaterial({
      coreColor: VEYRA_COLORS.goldLight,
      rimColor: VEYRA_COLORS.ivory,
      opacity: 1,
      tipIntensity: 1.35,
    });
    // Surrounding deep teal + ivory environmental path
    const envMat = createPathShaderMaterial({
      coreColor: VEYRA_COLORS.teal,
      rimColor: VEYRA_COLORS.ivory,
      opacity: 0.5,
      tipIntensity: 0.4,
    });
    envMat.uniforms.uPulseSpeed.value = 0.16;

    // Three slender architectural milestone planes for Ch 2 scroll storytelling
    const msGeo = new THREE.BoxGeometry(0.018, 1.15, 0.65);
    const msMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.tealRim,
      metalness: 0.85,
      roughness: 0.35,
      transparent: true,
      opacity: 0,
    });

    return { leftGeo, rightGeo, envGeo, leftMat, rightMat, envMat, msGeo, msMat };
  }, []);

  useEffect(() => {
    return () => {
      assets.leftGeo.dispose();
      assets.rightGeo.dispose();
      assets.envGeo.dispose();
      assets.leftMat.dispose();
      assets.rightMat.dispose();
      assets.envMat.dispose();
      assets.msGeo.dispose();
      assets.msMat.dispose();
    };
  }, [assets]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    const ch = sceneStore.chapter;
    const k = 1 - Math.exp(-5.2 * dt);

    if (!sceneStore.reducedMotion) {
      assets.leftMat.uniforms.uTime.value = t;
      assets.rightMat.uniforms.uTime.value = t + 0.35;
      assets.envMat.uniforms.uTime.value = t * 0.7;
    }

    let draw = 1;
    let mainOpacity = 0.72;
    let envOpacity = 0.36;
    let spreadX = 0;
    let groupX = 0;
    let groupY = 0.25;
    let groupZ = 0;
    let msOpacity = 0;

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      draw = THREE.MathUtils.smoothstep(p, 0.0, 0.56);
      mainOpacity = 0.96 - THREE.MathUtils.smoothstep(p, 0.62, 0.88) * 0.42;
      envOpacity = 0.38;
      groupX = 0;
      groupY = 0.28;
    } else if (ch === "hero") {
      draw = 1;
      mainOpacity = 0.24;
      envOpacity = 0.26;
      groupX = 1.75;
      groupY = 0.12;
      groupZ = -0.85;
    } else if (ch === "convergence") {
      const cp = sceneStore.convergenceProgress;
      spreadX = Math.sin(cp * Math.PI) * 0.48;
      draw = 1;
      mainOpacity = 0.2;
      envOpacity = 0.24;
      groupX = 0.0;
      groupY = -0.15;
      groupZ = -3.8;
      msOpacity = Math.sin(cp * Math.PI) * 0.22;
    } else if (ch === "audience") {
      mainOpacity = 0;
      envOpacity = 0.14;
      spreadX = 2.6;
      groupZ = -3.2;
    } else if (ch === "showcase" || ch === "myCard") {
      mainOpacity = 0;
      envOpacity = 0.08;
      groupZ = -3.8;
      spreadX = 2.8;
    } else if (ch === "join") {
      const jp = sceneStore.joinProgress;
      draw = 1;
      mainOpacity = 0.36;
      envOpacity = 0.22;
      // Paths gradually draw together as wizard steps advance 1 -> 5
      spreadX = THREE.MathUtils.lerp(2.2, 0.18, jp);
      groupZ = -2.6;
      groupY = -0.15;
    } else if (ch === "verify") {
      draw = 1;
      const pulse = sceneStore.reducedMotion ? 0.5 : 0.42 + Math.sin(t * 1.4) * 0.12;
      mainOpacity = pulse;
      envOpacity = 0.24;
      spreadX = 0.22;
      groupZ = -2.1;
    } else if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      // Strong theatrical convergence draw on Ch 7 (0.2s .. 1.45s), calm fade once card takes center
      draw = THREE.MathUtils.smoothstep(rt, 0.18, 1.38);
      mainOpacity =
        THREE.MathUtils.smoothstep(rt, 0.12, 0.35) *
        (1 - THREE.MathUtils.smoothstep(rt, 1.8, 2.55) * 0.85);
      envOpacity = 0.44 * (1 - THREE.MathUtils.smoothstep(rt, 2.2, 3.0) * 0.65);
      groupX = 0;
      groupY = 0.1;
      groupZ = 0.1;
    } else if (ch === "complete") {
      mainOpacity = 0.18;
      envOpacity = 0.16;
      spreadX = 1.4;
      groupZ = -3.0;
    }

    if (typeof window !== "undefined" && window.innerWidth < 768 && ch === "hero") {
      groupX = 0;
      groupY = 1.15;
    }

    const kFast = 1 - Math.exp(-10 * dt);
    assets.leftMat.uniforms.uDrawProgress.value = THREE.MathUtils.lerp(
      assets.leftMat.uniforms.uDrawProgress.value,
      draw,
      ch === "reveal" || ch === "awakening" ? 1 : kFast
    );
    assets.rightMat.uniforms.uDrawProgress.value = assets.leftMat.uniforms.uDrawProgress.value;
    assets.leftMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      assets.leftMat.uniforms.uOpacity.value,
      mainOpacity,
      mainOpacity === 0 ? kFast : k
    );
    assets.rightMat.uniforms.uOpacity.value = assets.leftMat.uniforms.uOpacity.value;
    if (leftRef.current && rightRef.current) {
      leftRef.current.visible = assets.leftMat.uniforms.uOpacity.value > 0.015;
      rightRef.current.visible = leftRef.current.visible;
    }
    assets.envMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      assets.envMat.uniforms.uOpacity.value,
      envOpacity,
      k
    );
    assets.msMat.opacity = THREE.MathUtils.lerp(assets.msMat.opacity, msOpacity, k);

    if (leftRef.current && rightRef.current) {
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -spreadX, k);
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, spreadX, k);
      const tilt = ch === "convergence" ? sceneStore.convergenceProgress * 0.28 : 0;
      leftRef.current.rotation.z = THREE.MathUtils.lerp(leftRef.current.rotation.z, tilt, k);
      rightRef.current.rotation.z = THREE.MathUtils.lerp(rightRef.current.rotation.z, -tilt, k);
    }

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, groupX, k);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, groupY, k);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, groupZ, k);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        sceneStore.pointerX * 0.08,
        k
      );
    }

    if (envArcRef.current && !sceneStore.reducedMotion) {
      envArcRef.current.rotation.z = Math.sin(t * 0.14) * 0.06;
    }

    if (milestonesRef.current) {
      milestonesRef.current.visible = assets.msMat.opacity > 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={leftRef} geometry={assets.leftGeo} material={assets.leftMat} />
      <mesh ref={rightRef} geometry={assets.rightGeo} material={assets.rightMat} />
      <mesh ref={envArcRef} geometry={assets.envGeo} material={assets.envMat} />
      <group ref={milestonesRef} position={[0, -0.1, -0.4]}>
        <mesh position={[-1.55, 0.25, 0]} rotation={[0, 0.35, 0]} geometry={assets.msGeo} material={assets.msMat} />
        <mesh position={[0, 0, -0.2]} rotation={[0, 0, 0]} geometry={assets.msGeo} material={assets.msMat} />
        <mesh position={[1.55, -0.18, 0]} rotation={[0, -0.35, 0]} geometry={assets.msGeo} material={assets.msMat} />
      </group>
    </group>
  );
}
