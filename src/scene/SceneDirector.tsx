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
import { syncHomeSceneFromDOM } from "./homeScrollState";
import { SilkBackdrop } from "./objects/SilkBackdrop";
import { HeroSculptureV4 } from "./objects/HeroSculptureV4";
import { PerspectiveHorizonV4 } from "./objects/PerspectiveHorizonV4";
import { FoundingCard3D } from "./objects/FoundingCard3D";
import { AmbientMotes } from "./objects/AmbientMotes";

const camTarget = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();
const tmpBg = new THREE.Color();
const tmpKeyCol = new THREE.Color();
const tmpRimCol = new THREE.Color();

// Single continuous 3D camera journey spline (reversible forward/backward across Hero -> Closing!)
const CAMERA_RAIL_DESKTOP = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.28, 0.10, 6.45),  // 0.00 Hero
  new THREE.Vector3(0.04, 0.14, 7.15),  // 0.20 Ch 2 Convergence (centered so sculpture stays in gutter!)
  new THREE.Vector3(0.32, 0.34, 7.10),  // 0.42 Ch 3 Four Perspectives
  new THREE.Vector3(0.06, -0.04, 7.55), // 0.64 Ch 4 Ivory clearing
  new THREE.Vector3(0.0, 0.16, 5.95),   // 0.82 Ch 5 Card Studio (macro product rail)
  new THREE.Vector3(0.0, 0.02, 7.25),   // 1.00 Ch 6 Closing
]);
const LOOK_RAIL_DESKTOP = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.16, 0.04, 0.0),
  new THREE.Vector3(0.0, 0.02, -0.25),
  new THREE.Vector3(0.28, 0.02, -0.35),
  new THREE.Vector3(0.0, -0.08, -0.60),
  new THREE.Vector3(0.0, 0.04, 0.0),
  new THREE.Vector3(0.0, -0.08, -0.40),
]);
const splinePos = new THREE.Vector3();
const splineLook = new THREE.Vector3();

/**
 * VEYRA V3 SceneDirector:
 * - Pure cool sapphire-ink stage (#071015) — ZERO olive/brown/mud washes!
 * - Mounts ONE unified sculpture per chapter (`HeroSculptureV3`, `PerspectiveHorizonV3`, `FoundingCard3D`)
 *   retiring V2's KnotSculpture pileup & obscuring OpticalLens billboard.
 * - Adaptive 512×256 HDRI default (1K solely on verified hardware `ultra`), deferred after paint.
 * - Off-axis museum softbox + pointer-tracked Flashlight grazing PointLight.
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

  const useSmallHdri = tier !== "ultra";
  const ferndaleUrl = useSmallHdri
    ? "/assets/hdri/ferndale_studio_09_512.hdr"
    : "/assets/hdri/ferndale_studio_09_1k.hdr";
  const studioUrl = useSmallHdri
    ? "/assets/hdri/studio_small_09_512.hdr"
    : "/assets/hdri/studio_small_09_1k.hdr";

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    const loaded: THREE.Texture[] = [];

    loader.load(
      "/assets/textures/metal048b_rough.webp",
      (tex) => {
        if (!mounted) { tex.dispose(); return; }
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
        if (!mounted) { tex.dispose(); return; }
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
          if (cancelled) { hdr.dispose(); return; }
          const envRT = pmrem.fromEquirectangular(hdr);
          hdr.dispose();
          envCache.ferndale = envRT.texture;
          if (sceneStore.cardVariant === "professional" || sceneStore.chapter !== "showcase") {
            scene.environment = envRT.texture;
            scene.environmentIntensity = 0.86;
            envCache.activeKey = "ferndale";
          }
        },
        undefined,
        () => undefined
      );
    }, 900);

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
    if (sceneStore.onHome) syncHomeSceneFromDOM();
    const dt = Math.min(rawDt, 0.05);
    sceneStore.sceneTime += dt;

    if (monitorRef.current.tick(rawDt)) {
      onDowngrade();
    }

    const ch = sceneStore.chapter;

    sceneStore.pointerSpeed = THREE.MathUtils.lerp(sceneStore.pointerSpeed, 0, 1 - Math.exp(-5 * dt));
    sceneStore.scrollVelocity = THREE.MathUtils.lerp(sceneStore.scrollVelocity, 0, 1 - Math.exp(-4.5 * dt));

    if (ch === "awakening" && !sceneStore.introPaused) {
      if (sceneStore.reducedMotion) {
        sceneStore.introProgress = 1;
      } else if (sceneStore.introProgress < 1) {
        sceneStore.introProgress = Math.min(1, sceneStore.introProgress + dt / MOTION_DURATION.introSec);
      }
    }

    if (ch === "reveal" && sceneStore.revealActive) {
      if (sceneStore.reducedMotion) {
        sceneStore.revealElapsed = MOTION_DURATION.revealSec;
      } else {
        sceneStore.revealElapsed = Math.min(MOTION_DURATION.revealSec, sceneStore.revealElapsed + dt);
        if (sceneStore.revealElapsed >= 1.32 && !revealRippleFiredRef.current) {
          revealRippleFiredRef.current = true;
          triggerPondRipple(0.5, 0.5, 0.92);
        }
      }
    } else {
      revealRippleFiredRef.current = false;
    }

    // Lazy Studio Small 09 swap strictly for Ivory physical cardstock
    const needStudioSmall =
      tier !== "low" &&
      (ch === "showcase" || ch === "myCard" || ch === "reveal" || ch === "complete") &&
      sceneStore.cardVariant === "emerging";

    if (needStudioSmall) {
      if (envCacheRef.current.studioSmall && envCacheRef.current.activeKey !== "studioSmall") {
        scene.environment = envCacheRef.current.studioSmall;
        scene.environmentIntensity = 0.84;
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
              scene.environmentIntensity = 0.84;
              envCacheRef.current.activeKey = "studioSmall";
            }
          },
          undefined,
          () => pmrem.dispose()
        );
      }
    } else if (envCacheRef.current.ferndale && envCacheRef.current.activeKey !== "ferndale") {
      scene.environment = envCacheRef.current.ferndale;
      scene.environmentIntensity = 0.86;
      envCacheRef.current.activeKey = "ferndale";
    }

    // Smooth cinematic camera rails (exact frustum positioning lives inside each actor via framing.ts!)
    const isPortrait = typeof window !== "undefined" && window.innerWidth < 640 && window.innerHeight > 500;
    const zMul = isPortrait ? 1.24 : 1.0;

    desiredPos.set(0, 0.10, 6.75 * zMul);
    desiredLook.set(0, 0.04, 0);

    const isHomeChapter =
      ch === "hero" ||
      ch === "convergence" ||
      ch === "audience" ||
      ch === "journey" ||
      ch === "showcase" ||
      ch === "closing";

    if (ch === "awakening") {
      // 6-beat opening camera: wide pullback -> smooth push-in -> Beat 5 gentle gallery arc orbit!
      const p = sceneStore.introProgress;
      const pushIn = THREE.MathUtils.smoothstep(p, 0.0, 0.68);
      const orbitP = THREE.MathUtils.smoothstep(p, 0.68, 1.0);
      const orbitArc = Math.sin(orbitP * Math.PI) * (isPortrait ? 0.14 : 0.64);
      desiredPos.set(
        (isPortrait ? 0 : 0.22) + orbitArc,
        THREE.MathUtils.lerp(0.26, 0.10, pushIn) + Math.sin(orbitP * Math.PI) * 0.08,
        THREE.MathUtils.lerp(8.15, 6.45, pushIn) * zMul
      );
      desiredLook.set(isPortrait ? 0 : 0.18, 0.04, 0);
    } else if (isHomeChapter) {
      // Smooth continuous scroll-linked spline traversal (ZERO hard section cuts!)
      const sp = THREE.MathUtils.clamp(sceneStore.pageScroll, 0, 1);
      CAMERA_RAIL_DESKTOP.getPointAt(sp, splinePos);
      LOOK_RAIL_DESKTOP.getPointAt(sp, splineLook);
      desiredPos.set(
        isPortrait ? 0 : splinePos.x,
        splinePos.y,
        (splinePos.z - (ch === "showcase" ? sceneStore.cardZoom * 0.6 : 0)) * zMul
      );
      desiredLook.set(isPortrait ? 0 : splineLook.x, splineLook.y, splineLook.z);
      if (ch === "audience") {
        const roleShift =
          sceneStore.activeRole === "professional" ? 0.24 :
          sceneStore.activeRole === "student" ? -0.20 :
          sceneStore.activeRole === "founder" ? 0.10 : -0.12;
        desiredPos.x += roleShift * (isPortrait ? 0.2 : 0.45);
      }
      if (camera instanceof THREE.PerspectiveCamera) {
        const targetFov = 36 + Math.sin(sp * Math.PI) * 1.4 - (ch === "showcase" ? 0.8 : 0);
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-3.2 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (ch === "reveal") {
      const push = THREE.MathUtils.smoothstep(sceneStore.revealElapsed, 1.32, 2.7);
      desiredPos.set(0, THREE.MathUtils.lerp(0.20, 0.14, push), THREE.MathUtils.lerp(7.1, 5.45, push) * zMul);
      desiredLook.set(0, 0.08, 0);
    } else if (ch === "complete" || ch === "myCard") {
      desiredPos.set(0, 0.14, (ch === "myCard" ? 6.2 : 5.55) * zMul);
      desiredLook.set(0, 0.06, 0);
    } else if (ch === "join" || ch === "verify") {
      desiredPos.set(0, 0.0, 8.2 * zMul);
      desiredLook.set(0, 0, -1.8);
    }

    if (!sceneStore.reducedMotion && ch !== "reveal") {
      desiredPos.x += sceneStore.pointerX * 0.16;
      desiredPos.y += sceneStore.pointerY * 0.09;
    }

    const kCam = 1 - Math.exp(-3.6 * dt);
    camera.position.lerp(desiredPos, kCam);
    camTarget.lerp(desiredLook, kCam);
    camera.lookAt(camTarget);

    // Pure cool ink-sapphire background (NEVER muddy grey/olive!)
    tmpBg.set(VEYRA_COLORS.inkAbyss);
    if (scene.background instanceof THREE.Color) scene.background.lerp(tmpBg, kCam);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.lerp(tmpBg, kCam);

    // Calibrated museum studio rig (cool sapphire rim + crisp neutral key)
    if (keyLightRef.current && rimLightRef.current) {
      const isIvoryCard =
        (ch === "showcase" || ch === "myCard" || ch === "reveal" || ch === "complete") &&
        sceneStore.cardVariant === "emerging";
      tmpKeyCol.set(isIvoryCard ? "#FFFFFF" : "#FFF8E8");
      tmpRimCol.set(isIvoryCard ? "#D7EAF0" : "#6FB6CC");
      keyLightRef.current.color.lerp(tmpKeyCol, kCam);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        isIvoryCard ? 1.62 : isPortrait ? 1.66 : 1.38,
        kCam
      );
      rimLightRef.current.color.lerp(tmpRimCol, kCam);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        isIvoryCard ? 0.80 : isPortrait ? 1.38 : 1.12,
        kCam
      );
    }

    if (flashLightRef.current) {
      const activeFlash = ch === "showcase" || ch === "myCard" || ch === "hero" || ch === "complete";
      const fx = sceneStore.reducedMotion
        ? -2.2
        : (ch === "showcase" ? 0.6 : ch === "myCard" ? -2.4 : 0.4) + sceneStore.pointerX * 2.0;
      const fy = sceneStore.reducedMotion ? 1.7 : 1.65 - sceneStore.pointerY * 1.25;
      flashLightRef.current.position.x = THREE.MathUtils.lerp(flashLightRef.current.position.x, fx, 1 - Math.exp(-5.5 * dt));
      flashLightRef.current.position.y = THREE.MathUtils.lerp(flashLightRef.current.position.y, fy, 1 - Math.exp(-5.5 * dt));
      flashLightRef.current.intensity = THREE.MathUtils.lerp(flashLightRef.current.intensity, activeFlash ? 0.62 : 0.25, kCam);
    }
  });

  const moteCount = tier === "ultra" ? 56 : tier === "high" ? 32 : 0;

  return (
    <>
      <color attach="background" args={[VEYRA_COLORS.inkAbyss]} />
      <fog attach="fog" args={[VEYRA_COLORS.inkAbyss, 9.5, 25]} />

      {/* Instant 0-KB procedural studio lightformers (elongated softboxes for satin gold & blown glass!) */}
      <Environment resolution={128} frames={1} environmentIntensity={0.84}>
        <Lightformer form="rect" intensity={3.2} position={[-4.8, 3.8, 4.4]} rotation={[0.2, 0.55, 0.22]} scale={[8.5, 2.2, 1]} color="#FFFBF0" />
        <Lightformer form="rect" intensity={2.4} position={[5.4, 2.0, 3.0]} rotation={[0, -0.6, -0.15]} scale={[6.8, 2.6, 1]} color="#88D2E8" />
        <Lightformer form="rect" intensity={1.8} position={[1.2, -3.2, 4.0]} rotation={[-0.6, 0, 0]} scale={[7.2, 1.4, 1]} color="#5CA8C2" />
        <Lightformer form="ring" intensity={1.4} position={[0, 5.6, -2.2]} rotation={[Math.PI / 2, 0, 0]} scale={9.0} color="#F2E6B2" />
      </Environment>

      <ambientLight intensity={0.30} color="#C9DEE6" />
      <directionalLight ref={keyLightRef} position={[-4.5, 4.8, 7]} intensity={1.38} color="#FFF8E8" />
      <directionalLight ref={rimLightRef} position={[5.2, 2.6, 4.2]} intensity={1.12} color="#6FB6CC" />
      <pointLight ref={flashLightRef} position={[0.4, 1.6, 4.4]} intensity={0.58} color="#FFF7E2" distance={12} />

      <SilkBackdrop tier={tier} />
      {moteCount > 0 && <AmbientMotes count={moteCount} />}
      <HeroSculptureV4 />
      <PerspectiveHorizonV4 />
      <FoundingCard3D roughnessMap={maps.roughness} normalMap={maps.normal} />
    </>
  );
}
