"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { sceneStore } from "../scene-store";

/**
 * Restrained atmospheric dust motes (strictly <= 180 desktop / 70 mobile — never particle soup).
 */
export function AmbientMotes({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cGold = new THREE.Color(VEYRA_COLORS.goldLight);
    const cTeal = new THREE.Color(VEYRA_COLORS.tealRim);
    const cIvory = new THREE.Color(VEYRA_COLORS.ivory);

    // Deterministic seeded LCG so SSR/hydration stays predictable
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 16;
      positions[i * 3 + 1] = (rand() - 0.5) * 10;
      positions[i * 3 + 2] = (rand() - 0.5) * 8 - 1.5;

      const pick = rand();
      const col = pick < 0.45 ? cGold : pick < 0.8 ? cIvory : cTeal;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      sizeAttenuation: true,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (!ref.current || sceneStore.reducedMotion) return;
    ref.current.rotation.y += dt * 0.008;
    ref.current.position.y = Math.sin(performance.now() * 0.00018) * 0.14;
    const targetOp =
      sceneStore.chapter === "join" || sceneStore.chapter === "verify" ? 0.15 : 0.26;
    material.opacity = THREE.MathUtils.lerp(material.opacity, targetOp, dt * 2.5);
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}
