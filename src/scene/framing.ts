/**
 * VEYRA V3 — Analytic Frustum Framing Table
 * Single pure source of truth converting viewport dimensions + camera FOV into
 * exact world-space positions & scales so sculptures and cards stay inside
 * guaranteed NDC lanes across 320px–2560px and mobile landscape (844×390).
 */

export type ViewportProfile = "desktop" | "tablet" | "mobilePortrait" | "mobileLandscape";

export interface FrustumInfo {
  profile: ViewportProfile;
  width: number;
  height: number;
  aspect: number;
  fovDeg: number;
  /** Half-height in world units at distance `dist` */
  halfH: (dist: number) => number;
  /** Half-width in world units at distance `dist` */
  halfW: (dist: number) => number;
}

export function getViewportProfile(w: number, h: number): ViewportProfile {
  if (h <= 500 && w > h) return "mobileLandscape";
  if (w < 640) return "mobilePortrait";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function computeFrustum(w: number, h: number, fovDeg = 36): FrustumInfo {
  const safeW = Math.max(320, w || 1440);
  const safeH = Math.max(320, h || 900);
  const aspect = safeW / safeH;
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  return {
    profile: getViewportProfile(safeW, safeH),
    width: safeW,
    height: safeH,
    aspect,
    fovDeg,
    halfH: (dist: number) => Math.max(0.5, dist) * tanHalf,
    halfW: (dist: number) => Math.max(0.5, dist) * tanHalf * aspect,
  };
}

export interface Placement {
  x: number;
  y: number;
  z: number;
  scale: number;
}

/**
 * Guaranteed Hero Sculpture placement:
 * - Desktop: Right third (`x_ndc ≈ +0.44`), copy safely owns left 48%.
 * - Tablet: Balanced upper-right clear of headline wrap.
 * - Mobile Portrait: Dedicated upper sky band safely below header & above H1.
 * - Mobile Landscape: Compact far-right accent so H1 + CTA fit inside 390px height!
 */
export function getHeroPlacement(f: FrustumInfo, camZ: number): Placement {
  const hw = f.halfW(camZ);
  const hh = f.halfH(camZ);
  switch (f.profile) {
    case "mobileLandscape":
      return { x: hw * 0.72, y: 0.04, z: -0.25, scale: Math.min(0.40, (hh * 1.0) / 2.2) };
    case "mobilePortrait": {
      const skyCenter = hh * 0.50; // cleanly below header, well above hero eyebrow!
      return {
        x: 0,
        y: skyCenter,
        z: -0.2,
        scale: Math.min(0.42, (hw * 0.78) / 1.55, (hh * 0.48) / 1.95),
      };
    }
    case "tablet":
      return {
        x: hw * 0.42,
        y: hh * 0.14,
        z: -0.1,
        scale: Math.min(0.74, (hw * 0.64) / 1.55),
      };
    default:
      return {
        x: Math.min(2.08, hw * 0.44),
        y: -0.02,
        z: 0.0,
        scale: Math.min(0.88, (hh * 0.96) / 2.15),
      };
  }
}

/**
 * Guaranteed Audience Perspective Horizon placement (Ch 3).
 * Never overlaps the left selector or editorial glass panel.
 */
export function getHorizonPlacement(f: FrustumInfo, camZ: number): Placement {
  const hw = f.halfW(camZ);
  const hh = f.halfH(camZ);
  switch (f.profile) {
    case "mobileLandscape":
      return { x: hw * 0.52, y: 0.0, z: -0.4, scale: 0.42 };
    case "mobilePortrait":
      return { x: 0, y: hh * 0.48, z: -0.4, scale: Math.min(0.46, (hw * 0.88) / 2.15) };
    case "tablet":
      return { x: hw * 0.42, y: hh * 0.08, z: -0.3, scale: Math.min(0.62, (hw * 0.65) / 1.9) };
    default:
      return { x: Math.min(2.25, hw * 0.46), y: 0.04, z: -0.2, scale: Math.min(0.88, (hh * 0.96) / 1.95) };
  }
}

/**
 * Guaranteed Founding Membership Card placement (Ch 5 Showcase & Ch 8/My Card).
 * Card native width = 3.172 world units (`1012:638`). Fits cleanly with >= 9% margin.
 */
export function getCardPlacement(
  f: FrustumInfo,
  camZ: number,
  mode: "showcase" | "reveal" | "complete" | "myCard"
): Placement {
  const hw = f.halfW(camZ);
  const hh = f.halfH(camZ);
  const CARD_W = 3.172;
  const CARD_H = 2.0;

  if (mode === "reveal" || mode === "complete") {
    const maxScaleW = (hw * 1.62) / CARD_W;
    const maxScaleH = (hh * 0.88) / CARD_H;
    const s = Math.min(f.profile === "desktop" ? 0.94 : 0.72, maxScaleW, maxScaleH);
    return {
      x: 0,
      y: f.profile === "mobilePortrait" ? hh * 0.14 : 0.16,
      z: 0,
      scale: s,
    };
  }

  if (mode === "myCard") {
    if (f.profile === "mobilePortrait") {
      return {
        x: 0,
        y: hh * 0.24,
        z: 0,
        scale: Math.min(0.62, (hw * 1.64) / CARD_W),
      };
    }
    return {
      x: Math.max(-1.85, -hw * 0.34),
      y: 0.14,
      z: 0,
      scale: Math.min(0.68, (hw * 0.88) / CARD_W),
    };
  }

  // Ch 5 Showcase
  switch (f.profile) {
    case "mobileLandscape":
      return {
        x: -hw * 0.42,
        y: 0.06,
        z: 0,
        scale: Math.min(0.56, (hw * 0.86) / CARD_W, (hh * 1.25) / CARD_H),
      };
    case "mobilePortrait": {
      const targetW = hw * 1.62; // ~81% viewport width — generous margins, legible name!
      return {
        x: 0,
        y: hh * 0.30,
        z: 0,
        scale: Math.min(0.60, targetW / CARD_W),
      };
    }
    case "tablet":
      return {
        x: 0,
        y: hh * 0.34,
        z: 0,
        scale: Math.min(0.68, (hw * 1.18) / CARD_W),
      };
    default:
      return {
        x: Math.min(1.66, hw * 0.36),
        y: 0.10,
        z: 0,
        scale: Math.min(0.82, (hw * 0.94) / CARD_W, (hh * 1.02) / CARD_H),
      };
  }
}
