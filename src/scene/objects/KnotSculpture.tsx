"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import type { GpuTier } from "../gpu-tier";
import { sceneStore } from "../scene-store";

interface KnotInnerProps {
  tier: "high" | "low";
  roughnessMap?: THREE.Texture | null;
}

/**
 * Supporting abstract sculpture (Hero Ch 1 ONLY — never dominates or repeats across chapters).
 * - High tier: single deduplicated Quantum Knot buffer instanced as 3 phase-shifted ribbons
 *   (exact 0.233s phase offset matching the original GLB animation kinematics!) recolored to
 *   VEYRA deep teal satin, muted antique gold, and pale ivory rim — zero rainbow neon remnants.
 * - Low / mobile tier: lightweight Torus Knot fallback (<= 95 KB). Never renders both together.
 */
function KnotInner({ tier, roughnessMap }: KnotInnerProps) {
  const url =
    tier === "high"
      ? "/assets/models/quantum_knot_opt.glb"
      : "/assets/models/torus_knot_opt.glb";

  const gltf = useLoader(GLTFLoader, url, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const groupRef = useRef<THREE.Group>(null);
  const instA = useRef<THREE.Mesh>(null);
  const instB = useRef<THREE.Mesh>(null);
  const instC = useRef<THREE.Mesh>(null);

  const { geometry, normScale, materials } = useMemo(() => {
    let foundGeo: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((obj) => {
      if (!foundGeo && (obj as THREE.Mesh).isMesh) {
        foundGeo = (obj as THREE.Mesh).geometry;
      }
    });
    if (!foundGeo) {
      foundGeo = new THREE.TorusKnotGeometry(1, 0.26, 96, 16);
    }
    const geo = foundGeo as THREE.BufferGeometry;
    geo.computeBoundingSphere();
    const radius = geo.boundingSphere?.radius || 1;
    const scale = (tier === "high" ? 2.15 : 1.75) / radius;

    const tealMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.tealRim,
      emissive: new THREE.Color(VEYRA_COLORS.teal),
      emissiveIntensity: 0.24,
      metalness: 0.72,
      roughness: 0.34,
      transparent: true,
      opacity: 0,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      emissive: new THREE.Color("#8B6E35"),
      emissiveIntensity: 0.22,
      metalness: 0.90,
      roughness: 0.28,
      transparent: true,
      opacity: 0,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.ivory,
      emissive: new THREE.Color(VEYRA_COLORS.ivory),
      emissiveIntensity: 0.14,
      metalness: 0.55,
      roughness: 0.38,
      transparent: true,
      opacity: 0,
    });

    return {
      geometry: geo,
      normScale: scale,
      materials: { tealMat, goldMat, ivoryMat },
    };
  }, [gltf, tier]);

  useEffect(() => {
    if (roughnessMap) {
      materials.goldMat.roughnessMap = roughnessMap;
      materials.goldMat.needsUpdate = true;
    }
  }, [roughnessMap, materials]);

  useEffect(() => {
    return () => {
      materials.tealMat.dispose();
      materials.goldMat.dispose();
      materials.ivoryMat.dispose();
    };
  }, [materials]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const ch = sceneStore.chapter;
    const k = 1 - Math.exp(-3.8 * dt);

    // Strictly a subtle SUPPORTING element in Awakening & Hero — fades away in Ch 2–8!
    let targetOp = 0;
    let targetX = 1.85;
    let targetY = 0.08;
    let targetZ = -1.75;
    let targetScale = normScale;

    if (ch === "awakening") {
      targetOp = THREE.MathUtils.smoothstep(sceneStore.introProgress, 0.45, 0.92) * 0.48;
      targetX = 0;
      targetZ = -2.2;
      targetScale = normScale * 0.95;
    } else if (ch === "hero") {
      targetOp = 0.62;
      targetX = 2.0;
      targetY = 0.08;
      targetZ = -1.85;
      targetScale = normScale * 1.04;
    } else {
      targetOp = 0;
      targetZ = -3.8;
    }

    if (typeof window !== "undefined" && window.innerWidth < 768 && ch === "hero") {
      targetX = 0;
      targetY = 1.62;
      targetZ = -2.1;
      targetScale = normScale * 0.56;
    }

    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));

    const curT = THREE.MathUtils.lerp(materials.tealMat.opacity, targetOp * 0.78, k);
    materials.tealMat.opacity = curT;
    materials.goldMat.opacity = THREE.MathUtils.lerp(materials.goldMat.opacity, targetOp * 0.52, k);
    materials.ivoryMat.opacity = THREE.MathUtils.lerp(materials.ivoryMat.opacity, targetOp * 0.36, k);

    g.visible = curT > 0.015;
    if (!g.visible || sceneStore.reducedMotion) return;

    const elapsed = state.clock.elapsedTime;
    // Calm slowed rotational cadence matching original 5.533s / 0.233s phase separation
    const omega = (Math.PI * 2) / 18.0;
    const phase = 0.265; // radians equivalent to ~0.233s offset

    if (instA.current) {
      instA.current.rotation.set(-Math.PI / 2, elapsed * omega + sceneStore.pointerX * 0.12, 0.25);
    }
    if (instB.current) {
      instB.current.rotation.set(-Math.PI / 2 + 0.18, (elapsed + 0.233) * omega + phase, 0.55);
    }
    if (instC.current) {
      instC.current.rotation.set(-Math.PI / 2 - 0.14, (elapsed + 0.466) * omega + phase * 2, -0.35);
    }
  });

  return (
    <group ref={groupRef} position={[2.0, 0.08, -1.85]}>
      <mesh ref={instA} geometry={geometry} material={materials.tealMat} />
      {tier === "high" && (
        <>
          <mesh ref={instB} geometry={geometry} material={materials.goldMat} />
          <mesh ref={instC} geometry={geometry} material={materials.ivoryMat} />
        </>
      )}
    </group>
  );
}

export function KnotSculpture({
  tier,
  roughnessMap,
}: {
  tier: GpuTier;
  roughnessMap?: THREE.Texture | null;
}) {
  if (tier === "fallback") return null;
  return (
    <Suspense fallback={null}>
      <KnotInner tier={tier} roughnessMap={roughnessMap} />
    </Suspense>
  );
}
