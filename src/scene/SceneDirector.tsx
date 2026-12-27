"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import { MOTION_DURATION } from "@/lib/motion/tokens";
import { FrameBudgetMonitor, type GpuTier } from "./gpu-tier";
import { sceneStore, triggerPondRipple } from "./scene-store";
import { SilkBackdrop } from "./objects/SilkBackdrop";
import { ConvergingPaths } from "./objects/ConvergingPaths";
import { VeyraEmblem3D } from "./objects/VeyraEmblem3D";
import { KnotSculpture } from "./objects/KnotSculpture";
import { AudienceCompass } from "./objects/AudienceCompass";
import { FoundingCard3D } from "./objects/FoundingCard3D";
import { OpticalLens } from "./objects/OpticalLens";
import { AmbientMotes } from "./objects/AmbientMotes";

const camTarget = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();
const tmpBg = new THREE.Color();
const tmpKeyCol = new THREE.Color();
const tmpRimCol = new THREE.Color();

/**
 * VEYRA V2 SceneDirector:
 * - Single persistent world orchestrator reading `sceneStore` at 60 FPS
 * - Adaptive 1K (Ultra/High) vs 512 (Medium/Low) HDRI loading (76% lighter on mobile!)
 * - Brighter Studio Small 09 calibration (0.82) fixing V1's muddy beige Ivory card
 * - Sunset Scroll lighting & background interpolation across Ink -> Teal -> Gold -> Ivory -> Teal
 * - Pointer-tracked Flashlight Mode grazing PointLight
 * - Hysteresis EMA frame-time downgrade (no oscillation!)
 */
export function SceneDirector({
  tier,
  onDowngrade,
}: {
  tier: GpuTier;
  onDowngrade: () => void;
}) {
  const { camera, scene, gl } = useThree();
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);
  const monitorRef = useRef(new FrameBudgetMonitor());
  const revealRippleFiredRef = useRef(false);

  const [maps, setMaps] = useState<{
    roughness: THREE.Texture | null;
    normal: THREE.Texture | null;
  }>({ roughness: null, normal: null });

  const envCacheRef = useRef<{
    ferndale: THREE.Texture | null;
    studioSmall: THREE.Texture | null;
    activeKey: "procedural" | "ferndale" | "studioSmall";
  }>({
    ferndale: null,
    studioSmall: null,
    activeKey: "procedural",
  });
  const studioLoadingRef = useRef(false);

  const useSmallHdri = tier === "medium" || tier === "low";
  const ferndaleUrl = useSmallHdri
    ? "/assets/hdri/ferndale_studio_09_512.hdr"
    : "/assets/hdri/ferndale_studio_09_1k.hdr";
  const studioUrl = useSmallHdri
    ? "/assets/hdri/studio_small_09_512.hdr"
    : "/assets/hdri/studio_small_09_1k.hdr";

  // Async PBR micro-roughness & lossless normal maps (non-blocking)
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    const loaded: THREE.Texture[] = [];

    loader.load(
      "/assets/textures/metal048b_rough.webp",
      (tex) => {
        if (!mounted) {
          tex.dispose();
          return;
        }
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        loaded.push(tex);
        setMaps((prev) => ({ ...prev, roughness: tex }));
      },
      undefined,
      () => undefined
    );

    loader.load(
      "/assets/textures/metal048b_normal.webp",
      (tex) => {
        if (!mounted) {
          tex.dispose();
          return;
        }
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        loaded.push(tex);
        setMaps((prev) => ({ ...prev, normal: tex }));
      },
      undefined,
      () => undefined
    );

    return () => {
      mounted = false;
      loaded.forEach((t) => t.dispose());
    };
  }, []);

  // Deferred adaptive HDRI load (leaves frame 0 instant on 0-KB Lightformers!)
  useEffect(() => {
    if (tier === "low" || tier === "fallback") return;
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const rgbe = new RGBELoader();
    const envCache = envCacheRef.current;
    let cancelled = false;

    const timer = window.setTimeout(() => {
      rgbe.load(
        ferndaleUrl,
        (hdr) => {
          if (cancelled) {
            hdr.dispose();
            return;
          }
          const envRT = pmrem.fromEquirectangular(hdr);
          hdr.dispose();
          envCache.ferndale = envRT.texture;
          if (
            sceneStore.cardVariant === "professional" ||
            sceneStore.chapter !== "showcase"
          ) {
            scene.environment = envRT.texture;
            scene.environmentIntensity = 0.88;
            envCache.activeKey = "ferndale";
          }
        },
        undefined,
        () => undefined
      );
    }, 1100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      pmrem.dispose();
      envCache.ferndale?.dispose();
      envCache.studioSmall?.dispose();
      envCache.ferndale = null;
      envCache.studioSmall = null;
    };
  }, [gl, scene, ferndaleUrl, tier]);

  useFrame((_, rawDt) => {
    if (sceneStore.tabHidden) return;
    const dt = Math.min(rawDt, 0.05);
    sceneStore.sceneTime += dt;

    // One-way hysteresis downgrade check
    if (monitorRef.current.tick(rawDt)) {
      onDowngrade();
    }

    const ch = sceneStore.chapter;

    // Decay pointer speed smoothly
    sceneStore.pointerSpeed = THREE.MathUtils.lerp(
      sceneStore.pointerSpeed,
      0,
      1 - Math.exp(-5 * dt)
    );
    sceneStore.scrollVelocity = THREE.MathUtils.lerp(
      sceneStore.scrollVelocity,
      0,
      1 - Math.exp(-4.5 * dt)
    );

    // Awakening intro timer (3.2s smooth convergence)
    if (ch === "awakening" && !sceneStore.introPaused) {
      if (sceneStore.reducedMotion) {
        sceneStore.introProgress = 1;
      } else if (sceneStore.introProgress < 1) {
        sceneStore.introProgress = Math.min(
          1,
          sceneStore.introProgress + dt / MOTION_DURATION.introSec
        );
      }
    }

    // Chapter 7 Reveal timer (3.8s skippable!) + single restrained Pond Ripple at vertex lock
    if (ch === "reveal" && sceneStore.revealActive) {
      if (sceneStore.reducedMotion) {
        sceneStore.revealElapsed = MOTION_DURATION.revealSec;
      } else {
        sceneStore.revealElapsed = Math.min(
          MOTION_DURATION.revealSec,
          sceneStore.revealElapsed + dt
        );
        if (sceneStore.revealElapsed >= 1.24 && !revealRippleFiredRef.current) {
          revealRippleFiredRef.current = true;
          triggerPondRipple(0.5, 0.5, 0.95);
        }
      }
    } else {
      revealRippleFiredRef.current = false;
    }

    // Adaptive HDRI cross-swap between Ferndale (Teal) and bright Studio Small (Ivory cardstock)
    const needStudioSmall =
      tier !== "low" &&
      (ch === "showcase" || ch === "myCard" || ch === "reveal" || ch === "complete") &&
      sceneStore.cardVariant === "emerging";

    if (needStudioSmall) {
      if (envCacheRef.current.studioSmall && envCacheRef.current.activeKey !== "studioSmall") {
        scene.environment = envCacheRef.current.studioSmall;
        scene.environmentIntensity = 0.82;
        envCacheRef.current.activeKey = "studioSmall";
      } else if (!envCacheRef.current.studioSmall && !studioLoadingRef.current) {
        studioLoadingRef.current = true;
        const pmrem = new THREE.PMREMGenerator(gl);
        new RGBELoader().load(
          studioUrl,
          (hdr) => {
            const rt = pmrem.fromEquirectangular(hdr);
            hdr.dispose();
            pmrem.dispose();
            envCacheRef.current.studioSmall = rt.texture;
            if (sceneStore.cardVariant === "emerging") {
              scene.environment = rt.texture;
              scene.environmentIntensity = 0.82;
              envCacheRef.current.activeKey = "studioSmall";
            }
          },
          undefined,
          () => {
            pmrem.dispose();
          }
        );
      }
    } else if (
      envCacheRef.current.ferndale &&
      envCacheRef.current.activeKey !== "ferndale"
    ) {
      scene.environment = envCacheRef.current.ferndale;
      scene.environmentIntensity = 0.88;
      envCacheRef.current.activeKey = "ferndale";
    }

    // Chapter camera choreography (continuous, reversible, responsive)
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const zMul = isMobile ? 1.34 : 1.0;

    desiredPos.set(0, 0.12, 6.8 * zMul);
    desiredLook.set(0, 0.04, 0);

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      desiredPos.set(
        0,
        THREE.MathUtils.lerp(0.28, 0.1, p),
        THREE.MathUtils.lerp(8.1, 6.65, p) * zMul
      );
      desiredLook.set(0, isMobile ? 0.45 : 0.14, 0);
    } else if (ch === "hero") {
      desiredPos.set(isMobile ? 0 : 0.56, isMobile ? 0.25 : 0.14, 6.55 * zMul);
      desiredLook.set(isMobile ? 0 : 0.34, isMobile ? 0.52 : 0.05, 0);
    } else if (ch === "convergence") {
      const cp = sceneStore.convergenceProgress;
      desiredPos.set(
        Math.sin(cp * Math.PI * 1.4) * (isMobile ? 0.25 : 0.8),
        THREE.MathUtils.lerp(0.18, 0.46, Math.sin(cp * Math.PI)),
        (7.35 - Math.sin(cp * Math.PI) * 0.78) * zMul
      );
      desiredLook.set(0, 0.06, 0);
    } else if (ch === "audience") {
      const roleYaw =
        sceneStore.activeRole === "professional"
          ? 0.4
          : sceneStore.activeRole === "student"
            ? -0.4
            : sceneStore.activeRole === "founder"
              ? 0.14
              : -0.22;
      desiredPos.set(
        (isMobile ? 0 : 0.28) + roleYaw * 0.48,
        0.58,
        isMobile ? 8.1 : 7.3
      );
      desiredLook.set(isMobile ? 0 : 0.55, isMobile ? 0.55 : 0.04, -0.55);
    } else if (ch === "journey") {
      desiredPos.set(
        THREE.MathUtils.lerp(-0.35, 0.35, sceneStore.journeyProgress),
        THREE.MathUtils.lerp(0.45, 0.15, sceneStore.journeyProgress),
        7.6 * zMul
      );
      desiredLook.set(0, 0, -1.0);
    } else if (ch === "showcase") {
      desiredPos.set(isMobile ? 0 : 0, 0.18, (6.05 - sceneStore.cardZoom * 0.65) * zMul);
      desiredLook.set(isMobile ? 0 : 0.18, isMobile ? 0.38 : 0.08, 0);
    } else if (ch === "closing") {
      desiredPos.set(0, 0.06, 7.6 * zMul);
      desiredLook.set(0, -0.2, -0.6);
    } else if (ch === "join") {
      desiredPos.set(0, -0.2, 8.6 * zMul);
      desiredLook.set(0, 0, -2.0);
    } else if (ch === "verify") {
      desiredPos.set(0, 0.02, 7.6 * zMul);
      desiredLook.set(0, 0.05, -1.5);
    } else if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      const push = THREE.MathUtils.smoothstep(rt, 1.25, 2.8);
      desiredPos.set(0, THREE.MathUtils.lerp(0.24, 0.16, push), THREE.MathUtils.lerp(7.15, 5.15, push) * zMul);
      desiredLook.set(0, 0.12, 0);
    } else if (ch === "complete" || ch === "myCard") {
      desiredPos.set(0, 0.16, (ch === "myCard" ? 6.2 : 5.45) * zMul);
      desiredLook.set(ch === "myCard" && !isMobile ? -0.1 : 0, isMobile ? 0.2 : 0.12, 0);
    }

    if (!sceneStore.reducedMotion && ch !== "reveal") {
      desiredPos.x += sceneStore.pointerX * 0.2;
      desiredPos.y += sceneStore.pointerY * 0.11;
    }

    const lerpRate = 1 - Math.exp(-3.6 * dt);
    camera.position.lerp(desiredPos, lerpRate);
    camTarget.lerp(desiredLook, lerpRate);
    camera.lookAt(camTarget);

    // Sunset Scroll background + lighting interpolation
    const ivoryMix = sceneStore.ivoryBlend;
    tmpBg.set(
      ch === "showcase" && sceneStore.cardVariant === "emerging"
        ? "#142934"
        : ch === "closing"
          ? "#091116"
          : VEYRA_COLORS.ink
    );
    if (ch === "journey" && ivoryMix > 0.01) {
      tmpBg.lerp(new THREE.Color("#E8DFCB"), ivoryMix * 0.85);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(tmpBg, lerpRate);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(tmpBg, lerpRate);
    }

    if (keyLightRef.current && rimLightRef.current) {
      const isIvoryCard =
        (ch === "showcase" || ch === "myCard" || ch === "reveal" || ch === "complete") &&
        sceneStore.cardVariant === "emerging";
      tmpKeyCol.set(isIvoryCard ? "#FFFFFF" : ch === "audience" ? "#FFF4DB" : "#FFF0D0");
      tmpRimCol.set(isIvoryCard ? "#EBE0A0" : ch === "audience" ? "#DCE8EC" : "#8EC5D6");
      keyLightRef.current.color.lerp(tmpKeyCol, lerpRate);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        isIvoryCard ? 1.65 : ch === "audience" ? 1.52 : 1.32,
        lerpRate
      );
      rimLightRef.current.color.lerp(tmpRimCol, lerpRate);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        isIvoryCard ? 0.72 : ch === "audience" ? 1.15 : 0.92,
        lerpRate
      );
    }

    // Flashlight Mode grazing PointLight angled off-axis like a softbox (zero dead-centre hotspot!)
    if (flashLightRef.current) {
      const activeFlash =
        ch === "showcase" || ch === "myCard" || ch === "hero" || ch === "complete";
      const fx = sceneStore.reducedMotion
        ? -2.8
        : (ch === "showcase" ? 0.4 : ch === "myCard" ? -2.8 : -0.6) + sceneStore.pointerX * 2.2;
      const fy = sceneStore.reducedMotion ? 1.8 : 1.65 - sceneStore.pointerY * 1.4;
      flashLightRef.current.position.x = THREE.MathUtils.lerp(flashLightRef.current.position.x, fx, 1 - Math.exp(-5.5 * dt));
      flashLightRef.current.position.y = THREE.MathUtils.lerp(flashLightRef.current.position.y, fy, 1 - Math.exp(-5.5 * dt));
      flashLightRef.current.intensity = THREE.MathUtils.lerp(
        flashLightRef.current.intensity,
        activeFlash ? 0.56 : 0.28,
        lerpRate
      );
    }
  });

  const moteCount = tier === "ultra" ? 120 : tier === "high" ? 80 : tier === "medium" ? 45 : 0;

  return (
    <>
      <color attach="background" args={[VEYRA_COLORS.ink]} />
      <fog attach="fog" args={[VEYRA_COLORS.ink, 8.5, 24]} />

      {/* Instant 0-KB procedural studio lightformer rig so frame 0 gleams before HDRI completes */}
      <Environment resolution={128} frames={1} environmentIntensity={0.74}>
        <Lightformer form="rect" intensity={2.2} position={[-4.5, 3.6, 4.2]} scale={[6.5, 3.2, 1]} color="#FFF4DC" />
        <Lightformer form="rect" intensity={1.7} position={[5.2, 1.8, 3.2]} scale={[5.5, 4.2, 1]} color="#8BC2D4" />
        <Lightformer form="ring" intensity={1.25} position={[0, 5.2, -2.5]} rotation={[Math.PI / 2, 0, 0]} scale={8.5} color="#EBE0A0" />
      </Environment>

      <ambientLight intensity={0.34} color="#DFE8EC" />
      <directionalLight ref={keyLightRef} position={[-4.5, 4.5, 7]} intensity={1.32} color="#FFF0D0" />
      <directionalLight ref={rimLightRef} position={[5, 2.5, 4]} intensity={0.92} color="#8EC5D6" />
      <pointLight ref={flashLightRef} position={[-1.4, 0.8, 4.2]} intensity={0.52} color="#FFF0C8" distance={12} />

      <SilkBackdrop tier={tier} />
      {moteCount > 0 && <AmbientMotes count={moteCount} />}
      <ConvergingPaths />
      <VeyraEmblem3D roughnessMap={maps.roughness} normalMap={maps.normal} />
      <KnotSculpture tier={tier} roughnessMap={maps.roughness} />
      <AudienceCompass roughnessMap={maps.roughness} />
      <FoundingCard3D roughnessMap={maps.roughness} normalMap={maps.normal} />
      <OpticalLens tier={tier} />
    </>
  );
}
