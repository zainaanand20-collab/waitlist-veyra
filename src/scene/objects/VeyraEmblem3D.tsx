"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { MOTION_LAMBDA } from "@/lib/motion/tokens";
import { sceneStore } from "../scene-store";

interface VeyraEmblem3DProps {
  roughnessMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
}

/**
 * Precision-extruded 3D VEYRA "V" emblem (PDF p.5 straight-stroke geometry):
 * - Left stroke: Primary Champagne Gold #C9A96B
 * - Right stroke: Light Gold #EBE0A0
 * - Upgraded V2 satin bevels + Flashlight grazing glint + clean exit during Reveal/Verify
 *   so strokes never poke awkwardly out the top of cards or glass forms.
 */
export function VeyraEmblem3D({ roughnessMap, normalMap }: VeyraEmblem3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);

  const { leftGeo, rightGeo, leftMat, rightMat } = useMemo(() => {
    const lShape = new THREE.Shape();
    lShape.moveTo(-0.98, 1.05);
    lShape.lineTo(-0.71, 1.05);
    lShape.lineTo(-0.015, -1.05);
    lShape.lineTo(-0.20, -1.05);
    lShape.closePath();

    const rShape = new THREE.Shape();
    rShape.moveTo(0.71, 1.05);
    rShape.lineTo(0.98, 1.05);
    rShape.lineTo(0.20, -1.05);
    rShape.lineTo(0.015, -1.05);
    rShape.closePath();

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.026,
      bevelThickness: 0.028,
    };

    const lGeo = new THREE.ExtrudeGeometry(lShape, extrudeOpts);
    lGeo.center();
    lGeo.translate(-0.46, 0, 0);

    const rGeo = new THREE.ExtrudeGeometry(rShape, extrudeOpts);
    rGeo.center();
    rGeo.translate(0.46, 0, 0);

    const lMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      metalness: 0.88,
      roughness: 0.28,
      emissive: new THREE.Color("#8B6E35"),
      emissiveIntensity: 0.24,
      transparent: true,
      opacity: 0,
    });

    const rMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.goldLight,
      metalness: 0.84,
      roughness: 0.26,
      emissive: new THREE.Color("#9B8A4A"),
      emissiveIntensity: 0.20,
      transparent: true,
      opacity: 0,
    });

    return { leftGeo: lGeo, rightGeo: rGeo, leftMat: lMat, rightMat: rMat };
  }, []);

  useEffect(() => {
    if (roughnessMap) {
      leftMat.roughnessMap = roughnessMap;
      rightMat.roughnessMap = roughnessMap;
      leftMat.needsUpdate = true;
      rightMat.needsUpdate = true;
    }
    if (normalMap) {
      leftMat.normalMap = normalMap;
      leftMat.normalScale.set(0.11, 0.11);
      rightMat.normalMap = normalMap;
      rightMat.normalScale.set(0.09, 0.09);
      leftMat.needsUpdate = true;
      rightMat.needsUpdate = true;
    }
  }, [roughnessMap, normalMap, leftMat, rightMat]);

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
      leftMat.dispose();
      rightMat.dispose();
    };
  }, [leftGeo, rightGeo, leftMat, rightMat]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const ch = sceneStore.chapter;
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const k = 1 - Math.exp(-MOTION_LAMBDA.enterOpacity * dt);

    let targetOpacity = 0;
    let targetX = 0;
    let targetY = 0.25;
    let targetZ = 0;
    let targetScale = 1;
    let targetRotY = sceneStore.pointerX * 0.2;
    const targetRotX = -sceneStore.pointerY * 0.09;

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      targetOpacity = THREE.MathUtils.clamp(0.45 + THREE.MathUtils.smoothstep(p, 0.08, 0.45) * 0.55, 0, 1);
      targetScale = THREE.MathUtils.lerp(0.88, isMobile ? 0.48 : 0.96, THREE.MathUtils.smoothstep(p, 0.08, 0.55));
      targetX = 0;
      targetY = isMobile ? 2.02 : 0.24;
    } else if (ch === "hero") {
      targetOpacity = 0.98;
      targetX = isMobile ? 0 : 1.78;
      targetY = isMobile ? 2.18 : 0.1;
      targetZ = isMobile ? -0.45 : 0.12;
      targetScale = isMobile ? 0.44 : 0.92;
      targetRotY = -0.22 + sceneStore.pointerX * 0.18;
    } else if (ch === "reveal") {
      const t = sceneStore.revealElapsed;
      const fadeIn = THREE.MathUtils.smoothstep(t, 0.85, 1.35);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 1.55, 2.05);
      targetOpacity = fadeIn * fadeOut;
      targetScale = THREE.MathUtils.lerp(0.88, 1.12, THREE.MathUtils.smoothstep(t, 1.0, 2.0));
      targetX = 0;
      targetY = 0.12;
      targetZ = 0.18;
      targetRotY = -0.06 + sceneStore.pointerX * 0.08;
    } else if (ch === "closing") {
      targetOpacity = 0.16;
      targetScale = 1.65;
      targetZ = -2.8;
      targetY = -0.15;
    } else {
      targetOpacity = 0;
    }

    const kFade = targetOpacity === 0 ? 1 - Math.exp(-MOTION_LAMBDA.exitOpacity * dt) : k;
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, k);

    leftMat.opacity = THREE.MathUtils.lerp(leftMat.opacity, targetOpacity, kFade);
    rightMat.opacity = THREE.MathUtils.lerp(rightMat.opacity, targetOpacity, kFade);
    if (targetOpacity === 0 && leftMat.opacity < 0.05) {
      leftMat.opacity = 0;
      rightMat.opacity = 0;
    }
    g.visible = leftMat.opacity > 0.015;

    // Gentle parallax breathing between strokes during convergence
    if (leftRef.current && rightRef.current) {
      const sep =
        ch === "awakening"
          ? (1 - THREE.MathUtils.smoothstep(sceneStore.introProgress, 0.28, 0.66)) * 0.26
          : 0;
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -sep, k);
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, sep, k);
    }

    // Subtle Flashlight grazing warmth on hover
    const proximity = 1 - Math.min(1, Math.hypot(sceneStore.pointerX - 0.35, sceneStore.pointerY) * 0.65);
    leftMat.emissiveIntensity = 0.22 + proximity * 0.14;
    rightMat.emissiveIntensity = 0.18 + proximity * 0.12;
  });

  return (
    <group ref={groupRef} position={[0, 0.34, 0]} visible={false}>
      <mesh ref={leftRef} geometry={leftGeo} material={leftMat} />
      <mesh ref={rightRef} geometry={rightGeo} material={rightMat} />
    </group>
  );
}
