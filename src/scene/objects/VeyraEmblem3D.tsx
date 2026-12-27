"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { sceneStore } from "../scene-store";

interface VeyraEmblem3DProps {
  roughnessMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
}

/**
 * Precision-extruded 3D VEYRA "V" emblem:
 * Two straight beveled gold strokes (#C9A96B left, #EBE0A0 right) matching PDF p.5 spec.
 */
export function VeyraEmblem3D({ roughnessMap, normalMap }: VeyraEmblem3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);

  const { leftGeo, rightGeo, leftMat, rightMat } = useMemo(() => {
    // Left straight stroke converging down to (0, -1.05)
    const lShape = new THREE.Shape();
    lShape.moveTo(-0.98, 1.05);
    lShape.lineTo(-0.71, 1.05);
    lShape.lineTo(-0.015, -1.05);
    lShape.lineTo(-0.20, -1.05);
    lShape.closePath();

    // Right straight stroke converging down to (0, -1.05)
    const rShape = new THREE.Shape();
    rShape.moveTo(0.71, 1.05);
    rShape.lineTo(0.98, 1.05);
    rShape.lineTo(0.20, -1.05);
    rShape.lineTo(0.015, -1.05);
    rShape.closePath();

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.022,
      bevelThickness: 0.024,
    };

    const lGeo = new THREE.ExtrudeGeometry(lShape, extrudeOpts);
    lGeo.center();
    lGeo.translate(-0.46, 0, 0);

    const rGeo = new THREE.ExtrudeGeometry(rShape, extrudeOpts);
    rGeo.center();
    rGeo.translate(0.46, 0, 0);

    const lMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      metalness: 0.9,
      roughness: 0.24,
      emissive: new THREE.Color("#9A7837"),
      emissiveIntensity: 0.36,
      transparent: true,
      opacity: 0,
    });

    const rMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.goldLight,
      metalness: 0.86,
      roughness: 0.22,
      emissive: new THREE.Color("#A89854"),
      emissiveIntensity: 0.30,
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
      leftMat.normalScale.set(0.08, 0.08);
      rightMat.normalMap = normalMap;
      rightMat.normalScale.set(0.07, 0.07);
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
    const k = 1 - Math.exp(-5 * dt);

    let targetOpacity = 0;
    let targetX = 0;
    let targetY = 0.05;
    let targetZ = 0;
    let targetScale = 1;
    let targetRotY = sceneStore.pointerX * 0.22;
    const targetRotX = -sceneStore.pointerY * 0.10;

    if (ch === "awakening") {
      // Locks crisply once golden paths converge (0.38..0.68)
      const p = sceneStore.introProgress;
      targetOpacity = THREE.MathUtils.smoothstep(p, 0.36, 0.62);
      targetScale = THREE.MathUtils.lerp(0.86, 1.0, THREE.MathUtils.smoothstep(p, 0.36, 0.7));
      targetX = 0;
      targetY = 0.28;
    } else if (ch === "hero") {
      targetOpacity = 0.94;
      targetX = 1.75;
      targetY = 0.12;
      targetZ = 0.15;
      targetScale = 0.88;
      targetRotY = -0.26 + sceneStore.pointerX * 0.2;
    } else if (ch === "reveal") {
      const t = sceneStore.revealElapsed;
      // Peaks sharply at 1.25..2.05s, dissolves smoothly as the card swings out
      const fadeIn = THREE.MathUtils.smoothstep(t, 1.0, 1.55);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 1.95, 2.55);
      targetOpacity = fadeIn * fadeOut;
      targetScale = THREE.MathUtils.lerp(0.88, 1.18, THREE.MathUtils.smoothstep(t, 1.3, 2.4));
      targetX = 0;
      targetY = 0.08;
      targetZ = 0.2;
      targetRotY = -0.08 + sceneStore.pointerX * 0.1;
    } else if (ch === "verify") {
      targetOpacity = 0.22;
      targetScale = 1.45;
      targetZ = -2.2;
      targetY = 0.15;
    } else if (ch === "complete") {
      targetOpacity = 0.09;
      targetScale = 1.95;
      targetZ = -3.4;
    } else {
      targetOpacity = 0;
    }

    // Subtle mobile pull-center so hero V stays clearly above headline
    if (typeof window !== "undefined" && window.innerWidth < 768 && ch === "hero") {
      targetX = 0;
      targetY = 1.62;
      targetScale = 0.48;
    }

    const kFade = targetOpacity === 0 ? 1 - Math.exp(-14 * dt) : k;
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, k);

    leftMat.opacity = THREE.MathUtils.lerp(leftMat.opacity, targetOpacity, kFade);
    rightMat.opacity = THREE.MathUtils.lerp(rightMat.opacity, targetOpacity, kFade);
    if (targetOpacity === 0 && leftMat.opacity < 0.06) {
      leftMat.opacity = 0;
      rightMat.opacity = 0;
    }
    g.visible = leftMat.opacity > 0.015;

    // Gentle parallax breathing between strokes during convergence
    if (leftRef.current && rightRef.current) {
      const sep =
        ch === "awakening"
          ? (1 - THREE.MathUtils.smoothstep(sceneStore.introProgress, 0.35, 0.68)) * 0.28
          : 0;
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -sep, k);
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, sep, k);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.28, 0]} visible={false}>
      <mesh ref={leftRef} geometry={leftGeo} material={leftMat} castShadow />
      <mesh ref={rightRef} geometry={rightGeo} material={rightMat} castShadow />
    </group>
  );
}
