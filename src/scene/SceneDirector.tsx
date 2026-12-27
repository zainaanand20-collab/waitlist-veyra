"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import * as THREE from "three";
import { VEYRA_COLORS } from "@/design/tokens";
import type { GpuTier } from "./gpu-tier";
import { sceneStore } from "./scene-store";
import { createAmbientHaloMaterial } from "./shaders/pathShader";
import { ConvergingPaths } from "./objects/ConvergingPaths";
import { VeyraEmblem3D } from "./objects/VeyraEmblem3D";
import { KnotSculpture } from "./objects/KnotSculpture";
import { AudienceCompass } from "./objects/AudienceCompass";
import { FoundingCard3D } from "./objects/FoundingCard3D";
import { AmbientMotes } from "./objects/AmbientMotes";

const camTarget = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();

/**
 * Orchestrates camera motion, dual HDRI lazy loading, PBR micro-imperfection maps,
 * surrounding deep-teal/ivory atmospheric halo, and chapter-by-chapter 3D stage actors.
 */
export function SceneDirector({ tier }: { tier: GpuTier }) {
  const { camera, scene, gl } = useThree();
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
  const haloRef = useRef<THREE.Mesh>(null);

  const haloMat = useMemo(
    () => createAmbientHaloMaterial(VEYRA_COLORS.teal, VEYRA_COLORS.ink),
    []
  );

  // Async load compact 512px WebP PBR micro-roughness & lossless normal maps (non-blocking)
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

  // Lazy-load verified Poly Haven 1K HDRIs AFTER first paint (Ferndale first, Studio Small on Ivory card)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const rgbe = new RGBELoader();
    const envCache = envCacheRef.current;
    let cancelled = false;

    const timer = window.setTimeout(() => {
      rgbe.load(
        "/assets/hdri/ferndale_studio_09_1k.hdr",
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
      haloMat.dispose();
      envCache.ferndale?.dispose();
      envCache.studioSmall?.dispose();
    };
  }, [gl, scene, haloMat]);

  const studioLoadingRef = useRef(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const ch = sceneStore.chapter;

    // Advance awakening intro timer smoothly (stops once complete or paused)
    if (ch === "awakening" && !sceneStore.introPaused) {
      if (sceneStore.reducedMotion) {
        sceneStore.introProgress = 1;
      } else if (sceneStore.introProgress < 1) {
        sceneStore.introProgress = Math.min(1, sceneStore.introProgress + dt / 3.4);
      }
    }

    // Advance Chapter 7 card reveal timer (4.5s total)
    if (ch === "reveal" && sceneStore.revealActive) {
      if (sceneStore.reducedMotion) {
        sceneStore.revealElapsed = 4.5;
      } else {
        sceneStore.revealElapsed = Math.min(4.5, sceneStore.revealElapsed + dt);
      }
    }

    // Swap HDRI cleanly between Ferndale (Teal/Dark luxury) & Studio Small (Ivory neutral cardstock)
    const needStudioSmall =
      (ch === "showcase" || ch === "myCard" || ch === "reveal" || ch === "complete") &&
      sceneStore.cardVariant === "emerging";

    if (needStudioSmall) {
      if (envCacheRef.current.studioSmall && envCacheRef.current.activeKey !== "studioSmall") {
        scene.environment = envCacheRef.current.studioSmall;
        scene.environmentIntensity = 0.48;
        envCacheRef.current.activeKey = "studioSmall";
      } else if (!envCacheRef.current.studioSmall && !studioLoadingRef.current) {
        studioLoadingRef.current = true;
        const pmrem = new THREE.PMREMGenerator(gl);
        new RGBELoader().load(
          "/assets/hdri/studio_small_09_1k.hdr",
          (hdr) => {
            const rt = pmrem.fromEquirectangular(hdr);
            hdr.dispose();
            pmrem.dispose();
            envCacheRef.current.studioSmall = rt.texture;
            if (sceneStore.cardVariant === "emerging") {
              scene.environment = rt.texture;
              scene.environmentIntensity = 0.48;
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
      scene.environmentIntensity = 0.85;
      envCacheRef.current.activeKey = "ferndale";
    }

    // Chapter camera choreography
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const zMul = isMobile ? 1.32 : 1.0;

    desiredPos.set(0, 0.1, 6.8 * zMul);
    desiredLook.set(0, 0, 0);

    if (ch === "awakening") {
      const p = sceneStore.introProgress;
      desiredPos.set(0, THREE.MathUtils.lerp(0.28, 0.08, p), THREE.MathUtils.lerp(8.2, 6.7, p) * zMul);
      desiredLook.set(0, 0.18, 0);
    } else if (ch === "hero") {
      desiredPos.set(isMobile ? 0 : 0.65, isMobile ? 0.25 : 0.18, 6.6 * zMul);
      desiredLook.set(isMobile ? 0 : 0.35, isMobile ? 0.45 : 0.06, 0);
    } else if (ch === "convergence") {
      const cp = sceneStore.convergenceProgress;
      desiredPos.set(
        Math.sin(cp * Math.PI * 2) * (isMobile ? 0.35 : 0.95),
        THREE.MathUtils.lerp(0.2, 0.5, Math.sin(cp * Math.PI)),
        (7.4 - Math.sin(cp * Math.PI) * 0.9) * zMul
      );
      desiredLook.set(0, 0.1, 0);
    } else if (ch === "audience") {
      const roleYaw =
        sceneStore.activeRole === "professional"
          ? 0.45
          : sceneStore.activeRole === "student"
            ? -0.45
            : sceneStore.activeRole === "founder"
              ? 0.15
              : -0.25;
      desiredPos.set(
        (isMobile ? 0 : 0.25) + roleYaw * 0.5,
        0.72,
        (isMobile ? 8.2 : 7.5)
      );
      desiredLook.set(isMobile ? 0 : 0.55, isMobile ? 0.5 : 0.02, -0.6);
    } else if (ch === "showcase") {
      desiredPos.set(isMobile ? 0 : 0.0, 0.22, (6.2 - sceneStore.cardZoom * 0.7) * zMul);
      desiredLook.set(isMobile ? 0 : 0.15, isMobile ? 0.3 : 0.02, 0);
    } else if (ch === "join") {
      desiredPos.set(0, -0.25, 8.6 * zMul);
      desiredLook.set(0, 0, -2.0);
    } else if (ch === "verify") {
      desiredPos.set(0, 0.0, 7.6 * zMul);
      desiredLook.set(0, 0.05, -1.6);
    } else if (ch === "reveal") {
      const rt = sceneStore.revealElapsed;
      const push = THREE.MathUtils.smoothstep(rt, 1.35, 3.1);
      desiredPos.set(0, THREE.MathUtils.lerp(0.25, 0.12, push), THREE.MathUtils.lerp(7.2, 5.15, push) * zMul);
      desiredLook.set(0, 0.06, 0);
    } else if (ch === "complete" || ch === "myCard") {
      desiredPos.set(0, 0.14, (ch === "myCard" ? 6.25 : 5.5) * zMul);
      desiredLook.set(ch === "myCard" && !isMobile ? -0.1 : 0, isMobile ? 0.2 : 0.08, 0);
    }

    // Subtle pointer parallax (disabled under reduced motion)
    if (!sceneStore.reducedMotion && ch !== "reveal") {
      desiredPos.x += sceneStore.pointerX * 0.22;
      desiredPos.y += sceneStore.pointerY * 0.12;
    }

    const lerpRate = 1 - Math.exp(-3.4 * dt);
    camera.position.lerp(desiredPos, lerpRate);
    camTarget.lerp(desiredLook, lerpRate);
    camera.lookAt(camTarget);

    // Subtle radial deep-teal environmental halo shifts slightly warmer/brighter in Ivory showcase
    if (haloRef.current) {
      const intensity =
        ch === "join" || ch === "verify"
          ? 0.26
          : ch === "showcase" && sceneStore.cardVariant === "emerging"
            ? 0.56
            : 0.44;
      haloMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        haloMat.uniforms.uIntensity.value,
        intensity,
        lerpRate
      );
      haloMat.uniforms.uInner.value.lerp(
        new THREE.Color(
          ch === "showcase" && sceneStore.cardVariant === "emerging"
            ? "#2A5E70"
            : VEYRA_COLORS.teal
        ),
        lerpRate
      );
    }
  });

  return (
    <>
      <color attach="background" args={[VEYRA_COLORS.ink]} />
      <fog attach="fog" args={[VEYRA_COLORS.ink, 7.5, 22]} />

      {/* Instant 0-KB procedural studio lightformer rig so frame 0 glows realistically before HDRI finishes */}
      <Environment resolution={128} frames={1} environmentIntensity={0.68}>
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[-4.5, 3.5, 4]}
          scale={[6, 3, 1]}
          color="#FFF2D6"
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[5, 1.5, 3]}
          scale={[5, 4, 1]}
          color="#7FB5C8"
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          position={[0, 5, -3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
          color="#EBE0A0"
        />
      </Environment>

      {/* Key & rim lighting rig harmonized to Ink / Teal / Champagne Gold */}
      <ambientLight intensity={0.26} color="#DCE6EA" />
      <directionalLight
        position={[-4.5, 4.5, 7]}
        intensity={1.25}
        color="#FFF0D0"
      />
      <directionalLight
        position={[5, 2.5, 4]}
        intensity={0.85}
        color="#8EC5D6"
      />
      <pointLight
        position={[-1.5, 0.5, 4.5]}
        intensity={0.55}
        color="#EBE0A0"
        distance={14}
      />

      {/* Surrounding deep-teal volumetric depth halo */}
      <mesh ref={haloRef} position={[0, 0.2, -5.5]} material={haloMat}>
        <planeGeometry args={[18, 13]} />
      </mesh>

      <AmbientMotes count={tier === "high" ? 160 : 65} />
      <ConvergingPaths />
      <VeyraEmblem3D roughnessMap={maps.roughness} normalMap={maps.normal} />
      <KnotSculpture tier={tier} roughnessMap={maps.roughness} />
      <AudienceCompass roughnessMap={maps.roughness} />
      <FoundingCard3D roughnessMap={maps.roughness} normalMap={maps.normal} />
    </>
  );
}
