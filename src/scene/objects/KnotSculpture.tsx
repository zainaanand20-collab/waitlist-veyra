"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { MOTION_LAMBDA } from "@/lib/motion/tokens";
import type { GpuTier } from "../gpu-tier";
import { sceneStore } from "../scene-store";

function KnotInner({
  tier,
  roughnessMap,
}: {
  tier: "ultra" | "high" | "medium" | "low";
  roughnessMap?: THREE.Texture | null;
}) {
  const isHighDetail = tier === "ultra" || tier === "high";
  const url = isHighDetail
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
    const scale = (isHighDetail ? 2.18 : 1.72) / radius;

    // Silky satin VEYRA materials (softened emissive eliminates wireframe scratch look)
    const tealMat = new THREE.MeshStandardMaterial({
      color: "#2C6A7F",
      emissive: new THREE.Color(VEYRA_COLORS.teal),
      emissiveIntensity: 0.36,
      metalness: 0.52,
      roughness: 0.42,
      transparent: true,
      opacity: 0,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      emissive: new THREE.Color("#7A5F2E"),
      emissiveIntensity: 0.24,
      metalness: 0.78,
      roughness: 0.36,
      transparent: true,
      opacity: 0,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.ivory,
      emissive: new THREE.Color("#A8B4B0"),
      emissiveIntensity: 0.16,
      metalness: 0.32,
      roughness: 0.48,
      transparent: true,
      opacity: 0,
    });

    return {
      geometry: geo,
      normScale: scale,
      materials: { tealMat, goldMat, ivoryMat },
    };
  }, [gltf, isHighDetail]);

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

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const ch = sceneStore.chapter;
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const k = 1 - Math.exp(-3.6 * dt);
    const kFade = 1 - Math.exp(-(ch === "hero" || ch === "awakening" ? 4.2 : MOTION_LAMBDA.exitOpacity) * dt);

    // Strictly supporting sculpture in Ch 0/1 only — never repeats across chapters!
    let targetOp = 0;
    let targetX = 1.85;
    let targetY = 0.08;
    let targetZ = -2.25;
    let targetScale = normScale;

    if (ch === "awakening") {
      targetOp = THREE.MathUtils.smoothstep(sceneStore.introProgress, 0.42, 0.94) * 0.42;
      targetX = 0;
      targetY = isMobile ? 1.52 : 0.28;
      targetZ = -2.5;
      targetScale = normScale * (isMobile ? 0.56 : 0.92);
    } else if (ch === "hero") {
      targetOp = 0.54;
      targetX = isMobile ? 0 : 1.92;
      targetY = isMobile ? 1.72 : 0.1;
      targetZ = -2.25;
      targetScale = normScale * (isMobile ? 0.5 : 1.0);
    } else {
      targetOp = 0;
      targetZ = -4.2;
    }

    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));

    const curT = THREE.MathUtils.lerp(materials.tealMat.opacity, targetOp * 0.72, kFade);
    materials.tealMat.opacity = curT;
    materials.goldMat.opacity = THREE.MathUtils.lerp(materials.goldMat.opacity, targetOp * 0.44, kFade);
    materials.ivoryMat.opacity = THREE.MathUtils.lerp(materials.ivoryMat.opacity, targetOp * 0.30, kFade);

    if (targetOp === 0 && curT < 0.04) {
      materials.tealMat.opacity = 0;
      g.visible = false;
      return;
    }
    g.visible = curT > 0.015;
    if (!g.visible || sceneStore.reducedMotion) return;

    const elapsed = sceneStore.sceneTime;
    const omega = (Math.PI * 2) / 22.0;
    const phase = 0.265;

    if (instA.current) {
      instA.current.rotation.set(-Math.PI / 2, elapsed * omega + sceneStore.pointerX * 0.1, 0.25);
    }
    if (instB.current) {
      instB.current.rotation.set(-Math.PI / 2 + 0.16, (elapsed + 0.233) * omega + phase, 0.52);
    }
    if (instC.current) {
      instC.current.rotation.set(-Math.PI / 2 - 0.12, (elapsed + 0.466) * omega + phase * 2, -0.32);
    }
  });

  return (
    <group ref={groupRef} position={[1.92, 0.1, -2.25]}>
      <mesh ref={instA} geometry={geometry} material={materials.tealMat} />
      {isHighDetail && (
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
  if (tier === "fallback" || tier === "low") return null;
  return (
    <Suspense fallback={null}>
      <KnotInner tier={tier} roughnessMap={roughnessMap} />
    </Suspense>
  );
}
