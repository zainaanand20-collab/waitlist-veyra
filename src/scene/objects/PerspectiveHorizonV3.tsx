"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import type { MemberRole } from "@/lib/domain/types";
import { computeFrustum, getHorizonPlacement } from "../framing";
import { sceneStore, wallClockFade } from "../scene-store";
import { buildTaperedRibbonGeometry } from "../geometry/taperedRibbon";
import { createGlassArcMaterial } from "../shaders/liquidGlassArcShader";

const ROLE_ORDER: MemberRole[] = ["professional", "student", "founder", "small_business"];
const ROLE_ANGLES: Record<MemberRole, number> = {
  professional: 0,
  student: -Math.PI / 2,
  founder: -Math.PI,
  small_business: -Math.PI * 1.5,
};

function makeArcBlade(innerR: number, outerR: number, spanRad: number, depth: number) {
  const s = new THREE.Shape();
  const half = spanRad / 2;
  s.absarc(0, 0, outerR, -half, half, false);
  s.absarc(0, 0, innerR, half, -half, true);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  geo.center();
  return geo;
}

/**
 * VEYRA V3 — PerspectiveHorizonV3 (replaces V2's primitive cylinders/octahedron/boxes!)
 * One cohesive machined architectural horizon rail hosting four bespoke sculpted blades
 * matching the Hero sculpture's brushed champagne-gold, sapphire-teal & frosted-glass language:
 * - Professionals: 3 concentric cantilevered brushed-gold folio arcs (layered mastery)
 * - Students: upward-sweeping frosted-ivory aperture blade cradled in a curved teal ring
 * - Founders: two smoothly braided tapered gold & teal ribbons converging on a warm core
 * - Small Businesses: balanced vaulted colonnade of 3 beveled ribs over a sleek teal plinth
 */
export function PerspectiveHorizonV3({
  roughnessMap,
}: {
  roughnessMap?: THREE.Texture | null;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);
  const lastWallRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);
  const yawVelRef = useRef(0);
  const currentYawRef = useRef(0);

  const assets = useMemo(() => {
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#D5B675",
      metalness: 0.88,
      roughness: 0.28,
      emissive: new THREE.Color("#4F3C1C"),
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0,
    });
    const goldLightMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.goldLight,
      metalness: 0.84,
      roughness: 0.24,
      emissive: new THREE.Color("#5E5228"),
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0,
    });
    const tealMat = new THREE.MeshStandardMaterial({
      color: "#1F5568",
      metalness: 0.58,
      roughness: 0.34,
      emissive: new THREE.Color("#0C2B36"),
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: "#F0ECE3",
      metalness: 0.12,
      roughness: 0.42,
      emissive: new THREE.Color("#293B40"),
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      metalness: 0.80,
      roughness: 0.38,
      transparent: true,
      opacity: 0,
    });
    const glassArcMat = createGlassArcMaterial();

    // Professionals: 3 cantilevered folio arcs
    const proArc1 = makeArcBlade(0.46, 0.59, Math.PI * 0.92, 0.06);
    const proArc2 = makeArcBlade(0.65, 0.77, Math.PI * 0.78, 0.055);
    const proArc3 = makeArcBlade(0.83, 0.93, Math.PI * 0.62, 0.05);

    // Students: sleek sculpted architectural quill/sail blade (refined slim profile + gold spine!)
    const stuCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -0.58, 0),
      new THREE.Vector3(-0.10, -0.04, 0.09),
      new THREE.Vector3(0.08, 0.46, 0.06),
      new THREE.Vector3(0.22, 0.78, -0.02),
    ]);
    const stuBlade = buildTaperedRibbonGeometry(stuCurve, {
      lengthSegments: 52,
      radialSegments: 14,
      widthFn: (u) => 0.065 + Math.sin(u * Math.PI * 0.88) * 0.145,
      thicknessFn: (u) => 0.026 + Math.sin(u * Math.PI) * 0.036,
      twistFn: (u) => u * 0.55,
    });
    const stuHalo = makeArcBlade(0.56, 0.63, Math.PI * 1.48, 0.032);

    // Founders: twin braided beveled curves converging around a champagne core
    const fCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, -0.32, 0.16),
      new THREE.Vector3(-0.22, 0.36, 0.28),
      new THREE.Vector3(0.24, -0.28, -0.22),
      new THREE.Vector3(0.68, 0.34, 0.10),
    ]);
    const fCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.32, -0.14),
      new THREE.Vector3(-0.22, -0.34, -0.22),
      new THREE.Vector3(0.24, 0.30, 0.26),
      new THREE.Vector3(0.68, -0.32, -0.08),
    ]);
    const fGeoA = buildTaperedRibbonGeometry(fCurveA, {
      lengthSegments: 64,
      radialSegments: 14,
      widthFn: (u) => 0.048 + Math.sin(u * Math.PI) * 0.085,
      thicknessFn: (u) => 0.032 + Math.sin(u * Math.PI) * 0.042,
      twistFn: (u) => u * 1.3,
    });
    const fGeoB = buildTaperedRibbonGeometry(fCurveB, {
      lengthSegments: 64,
      radialSegments: 14,
      widthFn: (u) => 0.048 + Math.sin(u * Math.PI) * 0.085,
      thicknessFn: (u) => 0.032 + Math.sin(u * Math.PI) * 0.042,
      twistFn: (u) => -u * 1.3,
    });

    // Small Businesses: architectural triple-rib vaulted bridge over beveled plinth
    const archSmall = makeArcBlade(0.24, 0.32, Math.PI, 0.075);
    const archMain = makeArcBlade(0.36, 0.46, Math.PI, 0.09);
    const plinthShape = new THREE.Shape();
    plinthShape.moveTo(-0.82, -0.05);
    plinthShape.lineTo(0.82, -0.05);
    plinthShape.lineTo(0.76, 0.05);
    plinthShape.lineTo(-0.76, 0.05);
    plinthShape.closePath();
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    plinthGeo.center();

    return {
      mats: { goldMat, goldLightMat, tealMat, ivoryMat, railMat, glassArcMat },
      proArc1,
      proArc2,
      proArc3,
      stuBlade,
      stuHalo,
      fGeoA,
      fGeoB,
      archSmall,
      archMain,
      plinthGeo,
    };
  }, []);

  useEffect(() => {
    if (roughnessMap) {
      assets.mats.goldMat.roughnessMap = roughnessMap;
      assets.mats.goldLightMat.roughnessMap = roughnessMap;
      assets.mats.goldMat.needsUpdate = true;
      assets.mats.goldLightMat.needsUpdate = true;
    }
  }, [roughnessMap, assets]);

  useEffect(() => {
    return () => {
      Object.values(assets.mats).forEach((m) => m.dispose());
      [
        assets.proArc1,
        assets.proArc2,
        assets.proArc3,
        assets.stuBlade,
        assets.stuHalo,
        assets.fGeoA,
        assets.fGeoB,
        assets.archSmall,
        assets.archMain,
        assets.plinthGeo,
      ].forEach((g) => g.dispose());
    };
  }, [assets]);

  useFrame(({ size, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const nowWall = performance.now();
    const wallDtMs = Math.max(1, nowWall - lastWallRef.current);
    lastWallRef.current = nowWall;

    const root = rootRef.current;
    const wheel = wheelRef.current;
    if (!root || !wheel) return;

    const active = sceneStore.chapter === "audience";
    const op = wallClockFade(assets.mats.goldMat.opacity, active ? 1 : 0, wallDtMs, active ? 120 : 60);

    assets.mats.goldMat.opacity = op;
    assets.mats.goldLightMat.opacity = op;
    assets.mats.tealMat.opacity = op;
    assets.mats.ivoryMat.opacity = op;
    assets.mats.railMat.opacity = op * 0.42;
    assets.mats.glassArcMat.uniforms.uOpacity.value = op * 0.85;
    assets.mats.glassArcMat.uniforms.uTime.value = sceneStore.sceneTime;
    assets.mats.glassArcMat.uniforms.uPointer.value.set(sceneStore.pointerX, sceneStore.pointerY);

    root.visible = op > 0.015;
    if (!root.visible) return;

    const f = computeFrustum(size.width, size.height, 36);
    const place = getHorizonPlacement(f, camera.position.z);
    const k = 1 - Math.exp(-5.0 * dt);

    root.position.x = THREE.MathUtils.lerp(root.position.x, place.x, k);
    root.position.y = THREE.MathUtils.lerp(root.position.y, place.y, k);
    root.position.z = THREE.MathUtils.lerp(root.position.z, place.z, k);
    root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, place.scale, k));

    // Smooth critically damped spring orbit toward active perspective
    const targetYaw = ROLE_ANGLES[sceneStore.activeRole] + (sceneStore.reducedMotion ? 0 : sceneStore.pointerX * 0.14);
    if (sceneStore.reducedMotion) {
      currentYawRef.current = targetYaw;
      yawVelRef.current = 0;
    } else {
      const force = (targetYaw - currentYawRef.current) * 90;
      yawVelRef.current = (yawVelRef.current + force * dt) * Math.exp(-15 * dt);
      currentYawRef.current += yawVelRef.current * dt;
    }
    wheel.rotation.y = currentYawRef.current;
    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0.22 - (sceneStore.reducedMotion ? 0 : sceneStore.pointerY * 0.06), k);

    // Highlight focal sculpture prominently and face each blade outward toward the viewer!
    const activeIdx = ROLE_ORDER.indexOf(sceneStore.activeRole);
    nodeRefs.current.forEach((n, idx) => {
      if (!n) return;
      const sTarget = idx === activeIdx ? 1.18 : 0.62;
      n.scale.setScalar(THREE.MathUtils.lerp(n.scale.x, sTarget, k));
    });
  });

  const orbitR = 1.52;

  return (
    <group ref={rootRef} position={[2.2, 0.04, -0.2]} visible={false}>
      {/* Precision curved champagne-gold horizon tracks */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={assets.mats.railMat}>
        <torusGeometry args={[orbitR, 0.011, 12, 96]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={assets.mats.railMat}>
        <torusGeometry args={[orbitR * 0.62, 0.008, 12, 72]} />
      </mesh>

      <group ref={wheelRef}>
        {/* 0: PROFESSIONALS — Fanned brushed-gold folio arcs facing front-on */}
        <group
          ref={(el) => { nodeRefs.current[0] = el; }}
          position={[0, 0.06, orbitR]}
        >
          <mesh rotation={[0, 0, Math.PI * 0.25]} geometry={assets.proArc1} material={assets.mats.goldLightMat} />
          <mesh rotation={[0, 0.14, Math.PI * 0.02]} geometry={assets.proArc2} material={assets.mats.goldMat} />
          <mesh rotation={[0, -0.14, -Math.PI * 0.22]} geometry={assets.proArc3} material={assets.mats.tealMat} />
        </group>

        {/* 1: STUDENTS — Sculpted ivory sail angled obliquely + glass halo */}
        <group
          ref={(el) => { nodeRefs.current[1] = el; }}
          position={[orbitR, 0.04, 0]}
          rotation={[0, Math.PI * 0.28, 0]}
        >
          <mesh geometry={assets.stuBlade} material={assets.mats.ivoryMat} />
          <mesh rotation={[0.12, 0.28, 0.16]} geometry={assets.stuHalo} material={assets.mats.glassArcMat} />
        </group>

        {/* 2: FOUNDERS — Twin braided sculpted ribbons + champagne core */}
        <group
          ref={(el) => { nodeRefs.current[2] = el; }}
          position={[0, 0.04, -orbitR]}
          rotation={[0, Math.PI, 0]}
        >
          <mesh geometry={assets.fGeoA} material={assets.mats.goldLightMat} />
          <mesh geometry={assets.fGeoB} material={assets.mats.tealMat} />
          <mesh material={assets.mats.goldMat}>
            <sphereGeometry args={[0.13, 24, 24]} />
          </mesh>
        </group>

        {/* 3: SMALL BUSINESSES — Balanced architectural triple-rib vaulted colonnade */}
        <group
          ref={(el) => { nodeRefs.current[3] = el; }}
          position={[-orbitR, -0.02, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <mesh position={[0, -0.04, 0]} geometry={assets.plinthGeo} material={assets.mats.tealMat} />
          <mesh position={[-0.44, 0.16, 0]} geometry={assets.archSmall} material={assets.mats.goldMat} />
          <mesh position={[0, 0.24, 0]} geometry={assets.archMain} material={assets.mats.goldLightMat} />
          <mesh position={[0.44, 0.16, 0]} geometry={assets.archSmall} material={assets.mats.goldMat} />
        </group>
      </group>
    </group>
  );
}
