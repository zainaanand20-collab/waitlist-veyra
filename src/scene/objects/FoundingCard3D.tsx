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
import { computeFrustum, getCardPlacement } from "../framing";
import { sceneStore, wallClockFade } from "../scene-store";
import {
  createCardSheenMaterial,
  createContactShadowMaterial,
} from "../shaders/cardSheenShader";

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
 * Physical Founding Membership Card (strictly opaque physical metal/cardstock — NEVER glass!):
 * V2 fixes:
 * - Feathered radial contact shadow replaces V1's hard horizontal `floorMat` band
 * - Luminous crisp Ivory cardstock (#F4EFE3 base + brighter Studio Small 09 HDRI)
 * - Smoothed edge bevels + calibrated roughness eliminate mobile stippled bloom dots
 * - Rigid Book Flip damped spring physics (interruptible & reversible, zero paper bend)
 * - Broad softbox single Reveal sheen sweep (zero dead-centre hotspot)
 * - `showcaseVisible` scroll fade prevents mobile card bleeding behind buttons
 */
export function FoundingCard3D({
  roughnessMap,
  normalMap,
}: {
  roughnessMap?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const lastSignatureRef = useRef<string>("");
  const currentFlipRef = useRef(0);
  const flipVelRef = useRef(0);
  const lastWallRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);

  const {
    bodyGeo,
    faceGeo,
    sheenGeo,
    edgeMat,
    frontMat,
    backMat,
    sheenMat,
    shadowMat,
    frontCanvas,
    backCanvas,
    frontTex,
    backTex,
  } = useMemo(() => {
    const W = CARD_SPEC.worldWidth;
    const H = CARD_SPEC.worldHeight;
    const T = CARD_SPEC.worldThickness;
    const R = CARD_SPEC.worldRadius;

    const shape = makeRoundedShape(W, H, R);
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: T,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.011,
    });
    bodyGeo.center();

    const fShape = makeRoundedShape(W - 0.008, H - 0.008, R - 0.004);
    const faceGeo = new THREE.ShapeGeometry(fShape, 28);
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
      metalness: 0.86,
      roughness: 0.38,
      transparent: true,
      opacity: 0,
    });

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: fTex,
      metalness: 0.44,
      roughness: 0.36,
      clearcoat: 0.34,
      clearcoatRoughness: 0.30,
      reflectivity: 0.65,
      transparent: true,
      opacity: 0,
    });

    const backMat = new THREE.MeshPhysicalMaterial({
      map: bTex,
      metalness: 0.38,
      roughness: 0.40,
      clearcoat: 0.28,
      clearcoatRoughness: 0.34,
      transparent: true,
      opacity: 0,
    });

    const sheenMat = createCardSheenMaterial();
    const shadowMat = createContactShadowMaterial();

    return {
      bodyGeo,
      faceGeo,
      sheenGeo,
      edgeMat,
      frontMat,
      backMat,
      sheenMat,
      shadowMat,
      frontCanvas: fCanvas,
      backCanvas: bCanvas,
      frontTex: fTex,
      backTex: bTex,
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
      shadowMat.dispose();
      frontTex.dispose();
      backTex.dispose();
    };
  }, [bodyGeo, faceGeo, sheenGeo, edgeMat, frontMat, backMat, sheenMat, shadowMat, frontTex, backTex]);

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
    edgeMat.color.set(isPro ? VEYRA_COLORS.gold : VEYRA_COLORS.tealRim);
    edgeMat.emissive.set(isPro ? "#3B2B10" : "#12323D");
    edgeMat.emissiveIntensity = isPro ? 0.32 : 0.22;
    edgeMat.metalness = isPro ? 0.90 : 0.58;
    edgeMat.roughness = isPro ? 0.30 : 0.42;
    // Crisp luminous cardstock for Ivory (#F4EFE3), deep satin sheen for Teal
    frontMat.color.set(isPro ? "#FFFFFF" : "#F4EFE3");
    frontMat.metalness = isPro ? 0.46 : 0.03;
    frontMat.roughness = isPro ? 0.34 : 0.72;
    frontMat.clearcoat = isPro ? 0.36 : 0.08;
    frontMat.reflectivity = isPro ? 0.66 : 0.32;
    frontMat.emissive.set(isPro ? "#0C222B" : "#1C1A16");
    frontMat.emissiveIntensity = isPro ? 0.14 : 0.08;
    backMat.color.set(frontMat.color);
    backMat.metalness = frontMat.metalness * 0.85;
    backMat.roughness = Math.min(0.86, frontMat.roughness + 0.04);
    backMat.clearcoat = frontMat.clearcoat * 0.8;
    backMat.emissive.copy(frontMat.emissive);
    backMat.emissiveIntensity = frontMat.emissiveIntensity;
    sheenMat.uniforms.uColor.value.set(isPro ? VEYRA_COLORS.goldLight : "#FFFDF6");
  };

  useFrame(({ size, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const nowWall = performance.now();
    const wallDtMs = Math.max(1, nowWall - lastWallRef.current);
    lastWallRef.current = nowWall;
    const g = groupRef.current;
    if (!g) return;

    const ch = sceneStore.chapter;
    const activeData = sceneStore.cardData ?? SAMPLE_CARDS[sceneStore.cardVariant];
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

    // P0 FIX: Pure deterministic visibility derived from actual DOM occupancy on home!
    // Never depends on one-directional ScrollTrigger enter/leave events — scrolling up, down,
    // stopping at scrollY=4100 (609px vh), or jumping via navbar ALWAYS shows the card identically!
    const homeCardW = sceneStore.onHome ? sceneStore.weights.showcase : 0;
    const baseShow = sceneStore.onHome
      ? homeCardW > 0.01
      : ch === "reveal" || ch === "complete" || ch === "myCard";
    const targetOp = sceneStore.onHome ? homeCardW : baseShow ? 1 : 0;

    // Preserves cardVariant, cardFlipped, cardDragYaw, cardDragPitch, and cardZoom across exit/re-entry!
    const prevVisible = g.visible;
    if (!baseShow) {
      const nextOp = wallClockFade(edgeMat.opacity, 0, wallDtMs, 40);
      edgeMat.opacity = frontMat.opacity = backMat.opacity = nextOp < 0.04 ? 0 : nextOp;
      g.visible = edgeMat.opacity > 0;
      if (!g.visible && shadowRef.current) {
        shadowMat.uniforms.uOpacity.value = 0;
        shadowRef.current.visible = false;
      }
      if (!g.visible) return;
    } else {
      const nextOp = wallClockFade(edgeMat.opacity, targetOp, wallDtMs, targetOp === 0 ? 45 : 70);
      edgeMat.opacity = frontMat.opacity = backMat.opacity = nextOp;
      g.visible = edgeMat.opacity > 0.01;
    }

    if (shadowRef.current) {
      shadowMat.uniforms.uOpacity.value = edgeMat.opacity * 0.62;
      shadowRef.current.visible = edgeMat.opacity > 0.02;
    }

    if (!g.visible) return;

    const f = computeFrustum(size.width, size.height, 36);
    const camZ = camera.position.z;
    const k = 1 - Math.exp(-7.0 * dt);
    const t = sceneStore.sceneTime;

    const mode: "showcase" | "reveal" | "complete" | "myCard" =
      sceneStore.onHome
        ? "showcase"
        : ch === "reveal" || ch === "complete" || ch === "myCard"
          ? ch
          : "showcase";
    const place = getCardPlacement(f, camZ, mode);

    let posX = place.x;
    // On mobile portrait showcase, track live sticky #card-drag-stage slot so card stays ALWAYS visible with controls!
    let posY =
      sceneStore.onHome && f.profile === "mobilePortrait"
        ? sceneStore.mobileStageNdcY * f.halfH(camZ)
        : place.y;
    let posZ = ch === "showcase" || ch === "myCard" ? sceneStore.cardZoom * 0.42 : 0;
    let targetScale = place.scale;
    let baseYaw = ch === "myCard" ? 0.14 : ch === "showcase" ? (f.profile === "desktop" ? -0.18 : -0.06) : -0.06;
    let basePitch = 0.04;

    if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      if (sceneStore.reducedMotion) {
        sheenMat.uniforms.uIntensity.value = 0;
      } else {
        const entry = THREE.MathUtils.smoothstep(rt, 1.45, 2.55);
        const eased = 1 - Math.pow(1 - entry, 3.0);
        posY = THREE.MathUtils.lerp(-0.92, place.y, eased);
        posZ = THREE.MathUtils.lerp(-1.85, 0.0, eased);
        targetScale = place.scale * THREE.MathUtils.lerp(0.76, 1.0, eased);
        baseYaw = THREE.MathUtils.lerp(-1.12, -0.06, eased);
        basePitch = THREE.MathUtils.lerp(0.20, 0.03, eased);

        if (rt >= 2.55 && rt <= 3.38) {
          const sp = (rt - 2.55) / 0.83;
          sheenMat.uniforms.uProgress.value = THREE.MathUtils.lerp(-0.55, 1.55, sp);
          sheenMat.uniforms.uIntensity.value = Math.sin(sp * Math.PI) * 0.56;
        } else {
          sheenMat.uniforms.uIntensity.value = 0;
        }
      }
      posX = 0;
    } else if (ch === "complete") {
      sheenMat.uniforms.uIntensity.value = 0;
    }

    // Damped spring physics for rigid Book Flip (interruptible & reversible!)
    const flipTarget = sceneStore.cardFlipped ? Math.PI : 0;
    if (sceneStore.reducedMotion) {
      currentFlipRef.current = flipTarget;
      flipVelRef.current = 0;
    } else {
      const stiffness = 135;
      const damping = 18.5;
      const force = (flipTarget - currentFlipRef.current) * stiffness;
      flipVelRef.current = (flipVelRef.current + force * dt) * Math.exp(-damping * dt);
      currentFlipRef.current += flipVelRef.current * dt;
    }

    const floatY = sceneStore.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.032;
    const tiltX = sceneStore.reducedMotion ? 0 : -sceneStore.pointerY * 0.13;
    const tiltY = sceneStore.reducedMotion ? 0 : sceneStore.pointerX * 0.19;

    const finalYaw = baseYaw + currentFlipRef.current + sceneStore.cardDragYaw + tiltY;
    const finalPitch = basePitch + sceneStore.cardDragPitch + tiltX;

    // Snap card onto target position/scale when emerging from hidden so it never slides in sideways on mobile
    if (!prevVisible && g.visible) {
      g.position.set(posX, posY + floatY, posZ);
      g.scale.setScalar(targetScale);
      g.rotation.set(finalPitch, finalYaw, 0);
    } else {
      g.position.x = THREE.MathUtils.lerp(g.position.x, posX, k);
      g.position.y = THREE.MathUtils.lerp(g.position.y, posY + floatY, k);
      g.position.z = THREE.MathUtils.lerp(g.position.z, posZ, k);
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, finalYaw, k);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, finalPitch, k);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, 0, k);
    }

    // Contact shadow tracks card X and widens softly when card rotates near 90 deg
    if (shadowRef.current) {
      const turn = Math.abs(Math.sin(finalYaw));
      shadowRef.current.position.x = g.position.x;
      shadowRef.current.position.y = g.position.y - 1.25 * targetScale - 0.18;
      shadowRef.current.position.z = g.position.z;
      shadowRef.current.scale.set(
        THREE.MathUtils.lerp(3.6, 2.2, turn) * targetScale,
        1.1 * targetScale,
        1
      );
      shadowMat.uniforms.uSpread.value = THREE.MathUtils.lerp(1.0, 1.22, turn);
    }

    // Subtle macro softbox sheen sweep across interactive tilt, flips & variant changes
    if (ch !== "reveal" && !sceneStore.reducedMotion) {
      const sweepPos = 0.5 + sceneStore.pointerX * 0.65 + Math.sin(currentFlipRef.current) * 0.55;
      sheenMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sheenMat.uniforms.uProgress.value,
        sweepPos,
        1 - Math.exp(-5 * dt)
      );
      sheenMat.uniforms.uIntensity.value = Math.min(
        0.34,
        0.08 + Math.abs(sceneStore.pointerX) * 0.20 + Math.abs(flipVelRef.current) * 0.08
      );
    }
  });

  const faceZ = CARD_SPEC.worldThickness / 2 + 0.012;

  return (
    <>
      <group ref={groupRef} position={[1.72, 0.24, 0]} visible={false}>
        <mesh frustumCulled={false} geometry={bodyGeo} material={edgeMat} />
        <mesh frustumCulled={false} position={[0, 0, faceZ]} geometry={faceGeo} material={frontMat} />
        <mesh frustumCulled={false} position={[0, 0, faceZ + 0.002]} geometry={sheenGeo} material={sheenMat} />
        <mesh
          frustumCulled={false}
          position={[0, 0, -faceZ]}
          rotation={[0, Math.PI, 0]}
          geometry={faceGeo}
          material={backMat}
        />
      </group>

      {/* Soft feathered radial contact shadow (zero hard floor band!) */}
      <mesh
        ref={shadowRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[1.72, -1.05, 0]}
        material={shadowMat}
        visible={false}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
    </>
  );
}
