"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import type { MemberRole } from "@/lib/domain/types";
import { sceneStore } from "../scene-store";

const ROLE_ANGLES: Record<MemberRole, number> = {
  professional: 0,
  student: -Math.PI / 2,
  founder: -Math.PI,
  small_business: -Math.PI * 1.5,
};

/**
 * Distinct Chapter 3 sculptural compass (zero knot repetition!):
 * V2 fixes: lifted emissive fill prevents muddy brown shadows on gold strata discs,
 * and Student octahedron now reads crisp luminous Ivory #F4EFE3 (not peach!).
 */
export function AudienceCompass({
  roughnessMap,
}: {
  roughnessMap?: THREE.Texture | null;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);

  const mats = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({
      color: "#D6B778",
      emissive: new THREE.Color("#6B5329"),
      emissiveIntensity: 0.22,
      metalness: 0.84,
      roughness: 0.34,
      transparent: true,
      opacity: 0,
    });
    const goldLight = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.goldLight,
      emissive: new THREE.Color("#7B6F3E"),
      emissiveIntensity: 0.18,
      metalness: 0.78,
      roughness: 0.30,
      transparent: true,
      opacity: 0,
    });
    const teal = new THREE.MeshStandardMaterial({
      color: "#2D6C82",
      emissive: new THREE.Color(VEYRA_COLORS.teal),
      emissiveIntensity: 0.26,
      metalness: 0.62,
      roughness: 0.36,
      transparent: true,
      opacity: 0,
    });
    // Clean neutral ivory (zero warm peach shift!)
    const ivory = new THREE.MeshStandardMaterial({
      color: "#ECEAE4",
      emissive: new THREE.Color("#C7D4D6"),
      emissiveIntensity: 0.20,
      metalness: 0.08,
      roughness: 0.44,
      transparent: true,
      opacity: 0,
    });
    const ring = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      metalness: 0.75,
      roughness: 0.45,
      transparent: true,
      opacity: 0,
    });
    return { gold, goldLight, teal, ivory, ring };
  }, []);

  useEffect(() => {
    if (roughnessMap) {
      mats.gold.roughnessMap = roughnessMap;
      mats.gold.needsUpdate = true;
    }
  }, [roughnessMap, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const root = rootRef.current;
    const wheel = wheelRef.current;
    if (!root || !wheel) return;

    const active = sceneStore.chapter === "audience";
    const k = 1 - Math.exp(-(active ? 6.0 : 12.0) * dt);
    const targetOp = active ? 1 : 0;

    mats.gold.opacity = THREE.MathUtils.lerp(mats.gold.opacity, targetOp, k);
    mats.goldLight.opacity = mats.gold.opacity * 0.96;
    mats.teal.opacity = mats.gold.opacity * 0.96;
    mats.ivory.opacity = mats.gold.opacity * 0.96;
    mats.ring.opacity = mats.gold.opacity * 0.38;

    if (!active && mats.gold.opacity < 0.05) {
      mats.gold.opacity = 0;
      root.visible = false;
      return;
    }
    root.visible = mats.gold.opacity > 0.02;
    if (!root.visible) return;

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    root.position.x = THREE.MathUtils.lerp(root.position.x, isMobile ? 0 : 2.38, k);
    root.position.y = THREE.MathUtils.lerp(root.position.y, isMobile ? 1.55 : 0.04, k);
    root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, isMobile ? 0.50 : 0.76, k));

    const targetYaw = ROLE_ANGLES[sceneStore.activeRole] + sceneStore.pointerX * 0.14;
    wheel.rotation.y = THREE.MathUtils.lerp(wheel.rotation.y, targetYaw, k);
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      0.24 - sceneStore.pointerY * 0.07,
      k
    );
  });

  const orbitR = 1.68;

  return (
    <group ref={rootRef} position={[2.38, 0.04, -0.7]} visible={false}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ring}>
        <torusGeometry args={[orbitR, 0.012, 12, 96]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ring}>
        <torusGeometry args={[orbitR * 0.68, 0.009, 12, 72]} />
      </mesh>

      <group ref={wheelRef}>
        {/* PROFESSIONALS — Stacked machined Gold stratum discs */}
        <group position={[0, 0, orbitR]}>
          {[-0.46, -0.23, 0, 0.23, 0.46].map((y, idx) => (
            <mesh
              key={y}
              position={[0, y, 0]}
              material={idx === 2 ? mats.goldLight : idx % 2 === 0 ? mats.gold : mats.teal}
            >
              <cylinderGeometry args={[0.72 - Math.abs(idx - 2) * 0.1, 0.72 - Math.abs(idx - 2) * 0.1, 0.09, 48]} />
            </mesh>
          ))}
        </group>

        {/* STUDENTS — Crisp luminous Ivory crystal prism */}
        <group position={[orbitR, 0, 0]} rotation={[0.12, 0.4, 0]}>
          <mesh material={mats.ivory}>
            <octahedronGeometry args={[0.52, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.teal}>
            <torusGeometry args={[0.64, 0.024, 16, 48]} />
          </mesh>
        </group>

        {/* FOUNDERS — Interlocked Gold + Teal orbital rings */}
        <group position={[0, 0, -orbitR]}>
          <mesh rotation={[0.6, 0.4, 0]} material={mats.goldLight}>
            <torusGeometry args={[0.66, 0.055, 24, 64]} />
          </mesh>
          <mesh rotation={[-0.55, 1.05, 0.35]} material={mats.teal}>
            <torusGeometry args={[0.66, 0.055, 24, 64]} />
          </mesh>
          <mesh material={mats.gold}>
            <sphereGeometry args={[0.16, 24, 24]} />
          </mesh>
        </group>

        {/* SMALL BUSINESSES — Grounded architectural triple-arch bridge */}
        <group position={[-orbitR, -0.22, 0]}>
          <mesh position={[0, 0, 0]} material={mats.teal}>
            <boxGeometry args={[1.38, 0.1, 0.48]} />
          </mesh>
          {[-0.4, 0, 0.4].map((x, idx) => (
            <mesh
              key={x}
              position={[x, 0.12, 0]}
              rotation={[0, 0, 0]}
              material={idx === 1 ? mats.goldLight : mats.gold}
            >
              <torusGeometry args={[0.24 + (idx === 1 ? 0.08 : 0), 0.04, 16, 36, Math.PI]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
