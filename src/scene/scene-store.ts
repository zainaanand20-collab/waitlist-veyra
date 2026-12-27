import type { CardRenderData } from "@/lib/card/render-card";
import type { CardVariant, MemberRole } from "@/lib/domain/types";
import type { GpuTier } from "./gpu-tier";

export type SceneChapter =
  | "awakening"
  | "hero"
  | "convergence"
  | "audience"
  | "journey"
  | "showcase"
  | "closing"
  | "join"
  | "verify"
  | "reveal"
  | "complete"
  | "myCard"
  | "suspended";

export interface RippleEvent {
  x: number; // UV 0..1
  y: number; // UV 0..1
  t0: number; // scene elapsed seconds
  amp: number; // 0..1
}

/**
 * Single authoritative mutable WebGL/scroll state read inside R3F `useFrame`
 * without triggering React re-renders on scroll or pointer ticks.
 */
export const sceneStore = {
  chapter: "awakening" as SceneChapter,
  tier: "high" as GpuTier,
  /** 0..1 intro timeline progress */
  introProgress: 0,
  introPaused: false,
  /** 0..1 global homepage native scroll progress */
  pageScroll: 0,
  /** Signed smoothed scroll velocity [-4..4] */
  scrollVelocity: 0,
  /** 0..1 ScrollTrigger progress for Ch 2 */
  convergenceProgress: 0,
  /** 0..1 ScrollTrigger progress for Ch 4 Ivory clearing / Pour Scroll */
  journeyProgress: 0,
  /** 0..1 current ivory clearing blend (also drives adaptive nav surface) */
  ivoryBlend: 0,
  /** Selected Ch 3 audience role */
  activeRole: "professional" as MemberRole,
  /** 0..1 join wizard step progress (steps 1..5) */
  joinProgress: 0.2,
  /** Active card variant displayed in Ch 5 / Reveal / My Card */
  cardVariant: "professional" as CardVariant,
  cardFlipped: false,
  cardZoom: 0,
  cardDragYaw: 0,
  cardDragPitch: 0,
  /** Card data synced into 3D texture canvas */
  cardData: null as CardRenderData | null,
  /** Card Studio vertical exit opacity fade (fixes mobile scroll bleed!) */
  showcaseVisible: 1,
  /** Reveal sequence timer (0..3.8s) driven inside SceneDirector */
  revealActive: false,
  revealElapsed: 0,
  /** Normalized pointer [-1..1] */
  pointerX: 0,
  pointerY: 0,
  /** Pointer velocity magnitude [0..1] for optical lens deformation */
  pointerSpeed: 0,
  /** Flashlight grazing illumination normalized [-1..1] */
  flashlightX: -0.3,
  flashlightY: 0.4,
  /** Reduced motion override */
  reducedMotion: false,
  /** Tab hidden suspension flag */
  tabHidden: false,
  /** Trigger to reset showcase orbit */
  resetCardViewFlag: false,
  /** Pure deterministic live DOM-geometry chapter weights (0..1) — NEVER one-directional events! */
  weights: {
    hero: 1,
    convergence: 0,
    audience: 0,
    journey: 0,
    showcase: 0,
    closing: 0,
    footerExit: 0,
  },
  /** Live viewport NDC Y center [-1..1] of the mobile sticky Card Studio drag window */
  mobileStageNdcY: 0.42,
  /** True only while homepage is mounted so SceneDirector computes live rects cleanly */
  onHome: false,
  /** Clock time synced by SceneDirector for analytical Pond Ripples */
  sceneTime: 0,
  /** Ring buffer of up to 4 concurrent analytical Pond Ripples */
  ripples: [
    { x: 0.5, y: 0.5, t0: -99, amp: 0 },
    { x: 0.5, y: 0.5, t0: -99, amp: 0 },
    { x: 0.5, y: 0.5, t0: -99, amp: 0 },
    { x: 0.5, y: 0.5, t0: -99, amp: 0 },
  ] as RippleEvent[],
  rippleCursor: 0,
};

export function setSceneChapter(chapter: SceneChapter) {
  sceneStore.chapter = chapter;
}

export function triggerPondRipple(uvX: number, uvY: number, amp = 0.85) {
  if (sceneStore.reducedMotion) return;
  const idx = sceneStore.rippleCursor % 4;
  sceneStore.ripples[idx] = {
    x: Math.max(0, Math.min(1, uvX)),
    y: Math.max(0, Math.min(1, uvY)),
    t0: sceneStore.sceneTime,
    amp,
  };
  sceneStore.rippleCursor += 1;
}

/**
 * Wall-clock exponential fade resistant to low-FPS software renderers.
 * Guarantees inactive chapter actors (e.g., FoundingCard3D behind Ch 6/Footer)
 * reach exact 0 within ~180 ms of real time regardless of frame-delta clamping.
 */
export function wallClockFade(
  current: number,
  target: number,
  wallDtMs: number,
  halfLifeMs = 70
): number {
  const safeDt = Math.max(1, Math.min(wallDtMs, 2000));
  const k = 1 - Math.pow(0.5, safeDt / halfLifeMs);
  const next = current + (target - current) * k;
  if (Math.abs(target - next) < 0.025) return target;
  return next;
}
