"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MemberRole } from "@/lib/domain/types";
import { computeFrustum, getHorizonPlacement } from "../framing";
import { sceneStore, wallClockFade } from "../scene-store";
import { buildSilkDrapeGeometry } from "../geometry/silkDrape";
import { createSatinGoldClothMaterial } from "../shaders/satinGoldClothShader";
import { createBlownGlassSheetMaterial } from "../shaders/blownGlassSheetShader";

const ROLE_ORDER: MemberRole[] = ["professional", "student", "founder", "small_business"];

/**
 * VEYRA V4 — Unified Sculptural Audience Metaphors
 * Shares the EXACT Direction C brushed satin-gold silk + blown smoked-sapphire glass
 * material language as HeroSculptureV4 (zero primitive cylinders/boxes, zero disconnected toys!).
 * Only the active perspective blooms prominently center-stage on the right; switching roles
 * smoothly cross-blooms & rotates with coordinated depth motion.
 */
export function PerspectiveHorizonV4() {
  const rootRef = useRef<THREE.Group>(null);
  const groupRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);
  const opacitiesRef = useRef<number[]>([1, 0, 0, 0]);
  const lastWallRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);

  const assets = useMemo(() => {
    const makeGold = (phase: number, core = "#C6A45F", hi = "#F6E9BE") =>
      createSatinGoldClothMaterial({
        coreColor: core,
        highlightColor: hi,
        shadowColor: "#2C1E0B",
        phase,
        waveAmp: 0.022,
        opacity: 0,
      });

    const makeGlass = (phase: number, tint = "#0D4A60") =>
      createBlownGlassSheetMaterial({
        phase,
        waveAmp: 0.024,
        tintHex: tint,
        opacity: 0,
      });

    const mats = {
      proGold: makeGold(0.1),
      proGlass: makeGlass(0.9),
      stuGold: makeGold(1.4, "#D6BD83", "#FAF2D8"),
      stuGlass: makeGlass(2.2, "#155C74"),
      fndGold: makeGold(2.8),
      fndGlass: makeGlass(3.6),
      bizGold: makeGold(4.2, "#C9A866", "#F7EBC4"),
      bizGlass: makeGlass(5.0, "#0F5066"),
    };

    // -------------------------------------------------------------------------
    // 0. PROFESSIONALS — Three cantilevered horizontal satin-gold strata of wisdom
    //    cradled by a calm sweeping smoked-sapphire glass dome canopy.
    // -------------------------------------------------------------------------
    const proStrata = [0.46, 0.0, -0.46].map((y, idx) => {
      const span = 1.08 - idx * 0.14;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span, y - 0.10, -0.26 + idx * 0.10),
        new THREE.Vector3(-span * 0.32, y + 0.08, 0.22),
        new THREE.Vector3(span * 0.34, y + 0.04, 0.18),
        new THREE.Vector3(span, y - 0.12, -0.22 + idx * 0.08),
      ]);
      return buildSilkDrapeGeometry(curve, {
        lengthSegments: 80,
        radialSegments: 22,
        widthFn: (u) => 0.08 + Math.sin(u * Math.PI) * (0.19 - idx * 0.02),
        thicknessFn: () => 0.032,
        twistFn: (u) => (u - 0.5) * 0.36,
        camberFn: () => 0.06,
      });
    });
    const proDomeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.18, -0.22, -0.24),
      new THREE.Vector3(-0.76, 0.68, -0.10),
      new THREE.Vector3(0.0, 0.98, 0.08),
      new THREE.Vector3(0.76, 0.68, -0.10),
      new THREE.Vector3(1.18, -0.22, -0.24),
    ]);
    const proDome = buildSilkDrapeGeometry(proDomeCurve, {
      lengthSegments: 88,
      radialSegments: 24,
      widthFn: (u) => 0.09 + Math.sin(u * Math.PI) * 0.30,
      thicknessFn: () => 0.028,
      twistFn: (u) => (u - 0.5) * 0.45,
      camberFn: () => 0.14,
    });

    // -------------------------------------------------------------------------
    // 1. STUDENTS — Ascending double-petal unfurling satin-gold bud rising out
    //    of a curved diagonal smoked-sapphire aperture (growth & emerging potential).
    // -------------------------------------------------------------------------
    const stuPetalL = buildSilkDrapeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, -0.96, 0.04),
        new THREE.Vector3(-0.34, -0.34, 0.18),
        new THREE.Vector3(-0.56, 0.38, 0.06),
        new THREE.Vector3(-0.22, 1.06, -0.10),
      ]),
      {
        lengthSegments: 88,
        radialSegments: 24,
        widthFn: (u) => 0.03 + Math.sin(u * Math.PI * 0.94) * 0.28,
        thicknessFn: (u) => 0.020 + Math.sin(u * Math.PI) * 0.018,
        twistFn: (u) => u * 0.68 - 0.24,
        camberFn: (u) => 0.12 * Math.sin(u * Math.PI),
        foldFn: (u, x) => Math.sin(u * 4.2 + x * 1.6) * 0.032,
      }
    );
    const stuPetalR = buildSilkDrapeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.04, -0.96, -0.02),
        new THREE.Vector3(0.32, -0.28, -0.16),
        new THREE.Vector3(0.52, 0.46, 0.12),
        new THREE.Vector3(0.18, 1.18, -0.06),
      ]),
      {
        lengthSegments: 88,
        radialSegments: 24,
        widthFn: (u) => 0.03 + Math.sin(u * Math.PI * 0.94) * 0.26,
        thicknessFn: (u) => 0.018 + Math.sin(u * Math.PI) * 0.016,
        twistFn: (u) => -u * 0.62 + 0.2,
        camberFn: (u) => -0.11 * Math.sin(u * Math.PI),
      }
    );
    const stuAperture = buildSilkDrapeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.88, -0.58, -0.28),
        new THREE.Vector3(-0.52, 0.12, 0.36),
        new THREE.Vector3(0.12, 0.44, 0.42),
        new THREE.Vector3(0.84, 0.10, -0.18),
        new THREE.Vector3(0.68, -0.68, -0.34),
      ]),
      {
        lengthSegments: 92,
        radialSegments: 22,
        widthFn: (u) => 0.07 + Math.sin(u * Math.PI) * 0.24,
        thicknessFn: () => 0.022,
        twistFn: (u) => u * 0.95,
        camberFn: () => 0.09,
      }
    );

    // -------------------------------------------------------------------------
    // 2. FOUNDERS — Dynamic intertwined dual-helix ribbons converging around a
    //    warm satin champagne core (ambition, innovation & convergence).
    // -------------------------------------------------------------------------
    const fndCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.96, -0.68, 0.26),
      new THREE.Vector3(-0.42, 0.56, 0.42),
      new THREE.Vector3(0.28, -0.54, -0.38),
      new THREE.Vector3(0.92, 0.66, 0.18),
    ]);
    const fndCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.96, 0.66, -0.24),
      new THREE.Vector3(-0.36, -0.58, -0.34),
      new THREE.Vector3(0.32, 0.58, 0.40),
      new THREE.Vector3(0.92, -0.66, -0.16),
    ]);
    const fndRibbonA = buildSilkDrapeGeometry(fndCurveA, {
      lengthSegments: 100,
      radialSegments: 24,
      widthFn: (u) => 0.06 + Math.sin(u * Math.PI) * 0.22,
      thicknessFn: (u) => 0.024 + Math.sin(u * Math.PI) * 0.018,
      twistFn: (u) => u * 1.45,
      camberFn: () => 0.09,
    });
    const fndRibbonB = buildSilkDrapeGeometry(fndCurveB, {
      lengthSegments: 100,
      radialSegments: 24,
      widthFn: (u) => 0.06 + Math.sin(u * Math.PI) * 0.24,
      thicknessFn: (u) => 0.022 + Math.sin(u * Math.PI) * 0.018,
      twistFn: (u) => -u * 1.35,
      camberFn: () => -0.09,
    });
    const fndCore = new THREE.SphereGeometry(0.18, 32, 32);

    // -------------------------------------------------------------------------
    // 3. SMALL BUSINESSES — Three interconnected woven ribbon arches forming a
    //    self-supporting trefoil system (sustainable growth & resilience).
    // -------------------------------------------------------------------------
    const bizLoops = [0, 1, 2].map((i) => {
      const ang = (i * Math.PI * 2) / 3 - Math.PI / 2;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const theta = (k / 8) * Math.PI * 2;
        const r = 0.52 + 0.14 * Math.cos(theta);
        const cx = Math.cos(ang) * 0.34;
        const cy = Math.sin(ang) * 0.30;
        pts.push(
          new THREE.Vector3(
            cx + Math.cos(theta) * r,
            cy + Math.sin(theta) * r * 0.72,
            Math.sin(theta + ang) * 0.28
          )
        );
      }
      const c = new THREE.CatmullRomCurve3(pts, true);
      return buildSilkDrapeGeometry(c, {
        lengthSegments: 88,
        radialSegments: 20,
        widthFn: () => (i === 1 ? 0.11 : 0.095),
        thicknessFn: () => 0.022,
        twistFn: (u) => u * Math.PI * 0.5,
      });
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: "#F3E4B2",
      metalness: 0.90,
      roughness: 0.18,
      emissive: new THREE.Color("#7E6126"),
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0,
    });

    return {
      mats,
      coreMat,
      proStrata,
      proDome,
      stuPetalL,
      stuPetalR,
      stuAperture,
      fndRibbonA,
      fndRibbonB,
      fndCore,
      bizLoops,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(assets.mats).forEach((m) => m.dispose());
      assets.coreMat.dispose();
      assets.proStrata.forEach((g) => g.dispose());
      assets.proDome.dispose();
      assets.stuPetalL.dispose();
      assets.stuPetalR.dispose();
      assets.stuAperture.dispose();
      assets.fndRibbonA.dispose();
      assets.fndRibbonB.dispose();
      assets.fndCore.dispose();
      assets.bizLoops.forEach((g) => g.dispose());
    };
  }, [assets]);

  useFrame(({ size, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const nowWall = performance.now();
    const wallDtMs = Math.max(1, nowWall - lastWallRef.current);
    lastWallRef.current = nowWall;

    const root = rootRef.current;
    if (!root) return;

    // Strictly driven by deterministic live DOM weight (0 outside #people -> ZERO collision!)
    const audWeight = sceneStore.onHome ? sceneStore.weights.audience : 0;
    const t = sceneStore.sceneTime;
    const px = sceneStore.reducedMotion ? 0 : sceneStore.pointerX;
    const py = sceneStore.reducedMotion ? 0 : sceneStore.pointerY;

    const activeIdx = ROLE_ORDER.indexOf(sceneStore.activeRole);
    let anyVis = false;
    for (let i = 0; i < 4; i++) {
      const target = audWeight > 0.01 && i === activeIdx ? audWeight : 0;
      const nextOp = wallClockFade(opacitiesRef.current[i], target, wallDtMs, target > 0 ? 90 : 50);
      opacitiesRef.current[i] = nextOp < 0.02 ? 0 : nextOp;
      const g = groupRefs.current[i];
      if (g) {
        g.visible = nextOp > 0.015;
        if (g.visible) {
          anyVis = true;
          const k = 1 - Math.exp(-5.0 * dt);
          const sTarget = THREE.MathUtils.lerp(0.84, 1.0, nextOp);
          g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, sTarget, k));
          g.rotation.y = sceneStore.reducedMotion
            ? px * 0.1
            : Math.sin(t * 0.32 + i * 1.4) * 0.14 + px * 0.22;
          g.rotation.x = -py * 0.08 + (i === 0 ? 0.12 : 0.04);
        }
      }
    }

    const op = opacitiesRef.current;
    const pairs: Array<[THREE.ShaderMaterial, THREE.ShaderMaterial, number]> = [
      [assets.mats.proGold, assets.mats.proGlass, op[0]],
      [assets.mats.stuGold, assets.mats.stuGlass, op[1]],
      [assets.mats.fndGold, assets.mats.fndGlass, op[2]],
      [assets.mats.bizGold, assets.mats.bizGlass, op[3]],
    ];
    for (const [gm, glm, val] of pairs) {
      gm.uniforms.uOpacity.value = val;
      glm.uniforms.uOpacity.value = val * 0.92;
      if (!sceneStore.reducedMotion) {
        gm.uniforms.uTime.value = t;
        glm.uniforms.uTime.value = t;
      }
      gm.uniforms.uPointer.value.set(px, py);
      glm.uniforms.uPointer.value.set(px, py);
    }
    assets.coreMat.opacity = op[2];

    const prevRootVis = root.visible;
    root.visible = anyVis;
    if (!anyVis) return;

    const f = computeFrustum(size.width, size.height, 36);
    const place = getHorizonPlacement(f, camera.position.z);
    const k = 1 - Math.exp(-4.8 * dt);
    const breathe = sceneStore.reducedMotion ? 0 : Math.sin(t * 0.6) * 0.025;
    const targetScale =
      place.scale * (f.profile === "desktop" ? 1.06 : f.profile === "mobilePortrait" ? 1.12 : 0.98);
    // Snap directly into place when entering from hidden so mobile never catches mid-slide from desktop x=2.2!
    if (!prevRootVis) {
      root.position.set(place.x, place.y + breathe, place.z);
      root.scale.setScalar(targetScale);
    } else {
      root.position.x = THREE.MathUtils.lerp(root.position.x, place.x, k);
      root.position.y = THREE.MathUtils.lerp(root.position.y, place.y + breathe, k);
      root.position.z = THREE.MathUtils.lerp(root.position.z, place.z, k);
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, targetScale, k));
    }
  });

  return (
    <group ref={rootRef} position={[2.2, 0.04, -0.2]} visible={false}>
      {/* 0: PROFESSIONALS — Cantilevered satin-gold strata + smoked glass canopy */}
      <group ref={(el) => { groupRefs.current[0] = el; }} visible={false}>
        <mesh frustumCulled={false} renderOrder={1} geometry={assets.proDome} material={assets.mats.proGlass} />
        {assets.proStrata.map((geo, i) => (
          <mesh key={i} frustumCulled={false} renderOrder={2} geometry={geo} material={assets.mats.proGold} />
        ))}
      </group>

      {/* 1: STUDENTS — Ascending double-petal satin-gold bud + glass aperture */}
      <group ref={(el) => { groupRefs.current[1] = el; }} visible={false}>
        <mesh frustumCulled={false} renderOrder={1} geometry={assets.stuAperture} material={assets.mats.stuGlass} />
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.stuPetalL} material={assets.mats.stuGold} />
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.stuPetalR} material={assets.mats.stuGold} />
      </group>

      {/* 2: FOUNDERS — Twin helical ribbons converging around warm champagne core */}
      <group ref={(el) => { groupRefs.current[2] = el; }} visible={false}>
        <mesh frustumCulled={false} renderOrder={1} geometry={assets.fndRibbonB} material={assets.mats.fndGlass} />
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.fndRibbonA} material={assets.mats.fndGold} />
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.fndCore} material={assets.coreMat} />
      </group>

      {/* 3: SMALL BUSINESSES — Balanced trefoil interwoven gold & sapphire arches */}
      <group ref={(el) => { groupRefs.current[3] = el; }} visible={false}>
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.bizLoops[0]} material={assets.mats.bizGold} />
        <mesh frustumCulled={false} renderOrder={1} geometry={assets.bizLoops[1]} material={assets.mats.bizGlass} />
        <mesh frustumCulled={false} renderOrder={2} geometry={assets.bizLoops[2]} material={assets.mats.bizGold} />
      </group>
    </group>
  );
}
