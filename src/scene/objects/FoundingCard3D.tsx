"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CARD_SPEC, VEYRA_COLORS } from "@/design/tokens";
import {
  drawCardBack,
  drawCardFront,
  SAMPLE_CARDS,
  type CardRenderData,
} from "@/lib/card/render-card";
import { sceneStore } from "../scene-store";
import { createCardSheenMaterial } from "../shaders/cardSheenShader";

function makeRoundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Hero physical Founding Membership Card:
 * - Precision rounded beveled slab preserving exact 1012 × 638 ratio (3.172 × 2.000 units)
 * - Brushed metallic edge bezel using ambientCG Metal048B roughness & normal maps
 * - Front/back textures drawn by the EXACT shared deterministic 2D Canvas exporter
 * - Spring hover tilt, drag orbit, accessible front/back flip, single reveal sheen sweep
 */
export function FoundingCard3D({
  roughnessMap,
  normalMap,
}: {
  roughnessMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const floorRef = useRef<THREE.Mesh>(null);
  const lastSignatureRef = useRef<string>("");
  const currentFlipRef = useRef(0);
  const sheenFiredRef = useRef(false);

  const {
    bodyGeo,
    faceGeo,
    sheenGeo,
    edgeMat,
    frontMat,
    backMat,
    sheenMat,
    frontCanvas,
    backCanvas,
    frontTex,
    backTex,
    floorMat,
  } = useMemo(() => {
    const W = CARD_SPEC.worldWidth;
    const H = CARD_SPEC.worldHeight;
    const T = CARD_SPEC.worldThickness;
    const R = CARD_SPEC.worldRadius;

    // Beveled slab core
    const shape = makeRoundedShape(W, H, R);
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: T,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.01,
    });
    bodyGeo.center();

    // Exact rounded flat face plane with normalized [0..1] UVs
    const fShape = makeRoundedShape(W - 0.008, H - 0.008, R - 0.004);
    const faceGeo = new THREE.ShapeGeometry(fShape, 24);
    const pos = faceGeo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + (W - 0.008) / 2) / (W - 0.008);
      uvs[i * 2 + 1] = (pos.getY(i) + (H - 0.008) / 2) / (H - 0.008);
    }
    faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    const sheenGeo = faceGeo.clone();

    const fCanvas = document.createElement("canvas");
    fCanvas.width = CARD_SPEC.width * 2;
    fCanvas.height = CARD_SPEC.height * 2;
    const bCanvas = document.createElement("canvas");
    bCanvas.width = CARD_SPEC.width * 2;
    bCanvas.height = CARD_SPEC.height * 2;

    const fTex = new THREE.CanvasTexture(fCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    fTex.anisotropy = 8;

    const bTex = new THREE.CanvasTexture(bCanvas);
    bTex.colorSpace = THREE.SRGBColorSpace;
    bTex.anisotropy = 8;

    const edgeMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.gold,
      metalness: 0.94,
      roughness: 0.28,
      transparent: true,
      opacity: 0,
    });

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: fTex,
      metalness: 0.48,
      roughness: 0.34,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28,
      reflectivity: 0.72,
      transparent: true,
      opacity: 0,
    });

    const backMat = new THREE.MeshPhysicalMaterial({
      map: bTex,
      metalness: 0.42,
      roughness: 0.38,
      clearcoat: 0.32,
      clearcoatRoughness: 0.32,
      transparent: true,
      opacity: 0,
    });

    const sheenMat = createCardSheenMaterial();

    const floorMat = new THREE.MeshStandardMaterial({
      color: VEYRA_COLORS.inkAbyss,
      metalness: 0.4,
      roughness: 0.65,
      transparent: true,
      opacity: 0,
    });

    return {
      bodyGeo,
      faceGeo,
      sheenGeo,
      edgeMat,
      frontMat,
      backMat,
      sheenMat,
      frontCanvas: fCanvas,
      backCanvas: bCanvas,
      frontTex: fTex,
      backTex: bTex,
      floorMat,
    };
  }, []);

  useEffect(() => {
    if (roughnessMap) {
      edgeMat.roughnessMap = roughnessMap;
      edgeMat.needsUpdate = true;
    }
    if (normalMap) {
      edgeMat.normalMap = normalMap;
      edgeMat.normalScale.set(0.08, 0.08);
      edgeMat.needsUpdate = true;
    }
  }, [roughnessMap, normalMap, edgeMat]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      faceGeo.dispose();
      sheenGeo.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      sheenMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      floorMat.dispose();
    };
  }, [
    bodyGeo,
    faceGeo,
    sheenGeo,
    edgeMat,
    frontMat,
    backMat,
    sheenMat,
    frontTex,
    backTex,
    floorMat,
  ]);

  const paintCard = (data: CardRenderData) => {
    const fCtx = frontCanvas.getContext("2d");
    const bCtx = backCanvas.getContext("2d");
    if (!fCtx || !bCtx) return;

    drawCardFront(fCtx, data, { rounded: true, scale: 2 });
    frontTex.needsUpdate = true;

    void drawCardBack(bCtx, data, { rounded: true, scale: 2 }).then(() => {
      backTex.needsUpdate = true;
    });

    const isPro = data.variant === "professional";
    edgeMat.color.set(isPro ? VEYRA_COLORS.gold : VEYRA_COLORS.teal);
    edgeMat.metalness = isPro ? 0.94 : 0.65;
    edgeMat.roughness = isPro ? 0.28 : 0.42;
    frontMat.color.set(isPro ? "#FFFFFF" : "#D6CEBD");
    frontMat.metalness = isPro ? 0.52 : 0.02;
    frontMat.roughness = isPro ? 0.32 : 0.86;
    frontMat.clearcoat = isPro ? 0.38 : 0.04;
    frontMat.reflectivity = isPro ? 0.68 : 0.25;
    backMat.color.set(isPro ? "#FFFFFF" : "#D6CEBD");
    backMat.metalness = frontMat.metalness * 0.85;
    backMat.roughness = Math.min(0.92, frontMat.roughness + 0.04);
    backMat.clearcoat = isPro ? 0.3 : 0.04;
    sheenMat.uniforms.uColor.value.set(
      isPro ? VEYRA_COLORS.goldLight : "#FFFDF6"
    );
  };

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const ch = sceneStore.chapter;
    const activeData =
      sceneStore.cardData ?? SAMPLE_CARDS[sceneStore.cardVariant];
    const sig = `${activeData.variant}|${activeData.memberNo}|${activeData.name}|${activeData.city ?? ""}|${activeData.verifyUrl}|${activeData.isSample ? 1 : 0}`;
    if (sig !== lastSignatureRef.current) {
      lastSignatureRef.current = sig;
      paintCard(activeData);
    }

    if (sceneStore.resetCardViewFlag) {
      sceneStore.cardDragYaw = 0;
      sceneStore.cardDragPitch = 0;
      sceneStore.cardZoom = 0;
      sceneStore.resetCardViewFlag = false;
    }

    const show =
      ch === "showcase" || ch === "reveal" || ch === "complete" || ch === "myCard";
    const k = 1 - Math.exp(-(show ? 7.5 : 16) * dt);
    const targetOp = show ? 1 : 0;

    edgeMat.opacity = THREE.MathUtils.lerp(edgeMat.opacity, targetOp, k);
    frontMat.opacity = edgeMat.opacity;
    backMat.opacity = edgeMat.opacity;
    if (!show && edgeMat.opacity < 0.08) {
      edgeMat.opacity = 0;
      frontMat.opacity = 0;
      backMat.opacity = 0;
      g.visible = false;
    } else {
      g.visible = edgeMat.opacity > 0.015;
    }

    if (floorRef.current) {
      const fOp =
        ch === "showcase" || ch === "complete" || ch === "myCard" ? 0.42 : 0;
      floorMat.opacity = THREE.MathUtils.lerp(floorMat.opacity, fOp, k);
      floorRef.current.visible = floorMat.opacity > 0.01;
    }

    if (!g.visible) {
      sheenFiredRef.current = false;
      return;
    }

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const t = state.clock.elapsedTime;

    let posX = 0;
    let posY = 0;
    let posZ = 0;
    let targetScale = isMobile ? 0.68 : 0.96;
    let baseYaw = -0.24;
    let basePitch = 0.06;

    if (ch === "showcase") {
      posX = isMobile ? 0 : 1.72;
      posY = isMobile ? 1.48 : 0.08;
      posZ = sceneStore.cardZoom * 0.65;
      targetScale = isMobile ? 0.56 : 0.72;
      baseYaw = -0.22;
    } else if (ch === "myCard") {
      posX = isMobile ? 0 : -1.42;
      posY = isMobile ? 0.4 : 0.14;
      posZ = sceneStore.cardZoom * 0.55;
      targetScale = isMobile ? 0.58 : 0.64;
      baseYaw = 0.14;
    } else if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      // 10-beat theatrical unveiling!
      if (sceneStore.reducedMotion) {
        posY = 0.08;
        baseYaw = -0.12;
        sheenMat.uniforms.uIntensity.value = 0;
      } else {
        const entry = THREE.MathUtils.smoothstep(rt, 2.0, 3.2);
        const eased = 1 - Math.pow(1 - entry, 3.2);
        posY = THREE.MathUtils.lerp(-1.15, 0.08, eased);
        posZ = THREE.MathUtils.lerp(-2.2, 0.0, eased);
        targetScale =
          (isMobile ? 0.68 : 0.96) * THREE.MathUtils.lerp(0.68, 1.0, eased);
        // Rotates physically from dramatic edge-on profile into hero key light
        baseYaw = THREE.MathUtils.lerp(-1.42, -0.12, eased);
        basePitch = THREE.MathUtils.lerp(0.28, 0.04, eased);

        // ONE controlled diagonal gold metallic sheen sweep (3.12s -> 4.05s)
        if (rt >= 3.05 && rt <= 4.15) {
          const sp = (rt - 3.05) / 1.05;
          sheenMat.uniforms.uProgress.value = THREE.MathUtils.lerp(-0.55, 1.55, sp);
          sheenMat.uniforms.uIntensity.value = Math.sin(sp * Math.PI) * 0.72;
          sheenFiredRef.current = true;
        } else {
          sheenMat.uniforms.uIntensity.value = 0;
        }
      }
      posX = 0;
    } else if (ch === "complete") {
      posX = 0;
      posY = isMobile ? 0.55 : 0.16;
      targetScale = isMobile ? 0.62 : 0.92;
      baseYaw = -0.1;
      sheenMat.uniforms.uIntensity.value = 0;
    }

    // Gentle living float (zero bounce/jitter)
    const floatY = sceneStore.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.036;
    const flipTarget = sceneStore.cardFlipped ? Math.PI : 0;
    currentFlipRef.current = THREE.MathUtils.lerp(
      currentFlipRef.current,
      flipTarget,
      1 - Math.exp(-9.5 * dt)
    );

    const tiltX = sceneStore.reducedMotion ? 0 : -sceneStore.pointerY * 0.14;
    const tiltY = sceneStore.reducedMotion ? 0 : sceneStore.pointerX * 0.20;

    const finalYaw =
      baseYaw + currentFlipRef.current + sceneStore.cardDragYaw + tiltY;
    const finalPitch =
      basePitch + sceneStore.cardDragPitch + tiltX;

    g.position.x = THREE.MathUtils.lerp(g.position.x, posX, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, posY + floatY, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, posZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, finalYaw, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, finalPitch, k);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, 0, k);

    // Subtle sheen when flipping or gently panning after reveal if reveal isn't running
    if (ch !== "reveal") {
      const hoverSweep = Math.abs(sceneStore.pointerX) * 0.12;
      sheenMat.uniforms.uProgress.value = 0.5 + sceneStore.pointerX * 0.72;
      sheenMat.uniforms.uIntensity.value = sceneStore.reducedMotion ? 0 : hoverSweep;
    }
  });

  const faceZ = CARD_SPEC.worldThickness / 2 + 0.011;

  return (
    <>
      <group ref={groupRef} position={[1.72, 0.08, 0]} visible={false}>
        <mesh geometry={bodyGeo} material={edgeMat} castShadow receiveShadow />
        {/* Front Face */}
        <mesh position={[0, 0, faceZ]} geometry={faceGeo} material={frontMat} />
        {/* Single Sweep Metallic Sheen Plane */}
        <mesh
          position={[0, 0, faceZ + 0.002]}
          geometry={sheenGeo}
          material={sheenMat}
        />
        {/* Back Face (rotated 180° around Y) */}
        <mesh
          position={[0, 0, -faceZ]}
          rotation={[0, Math.PI, 0]}
          geometry={faceGeo}
          material={backMat}
        />
      </group>

      {/* Studio contact ground plane (Ch 4 / My Card / Complete) */}
      <mesh
        ref={floorRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.65, 0]}
        material={floorMat}
        receiveShadow
      >
        <circleGeometry args={[10, 64]} />
      </mesh>
    </>
  );
}
