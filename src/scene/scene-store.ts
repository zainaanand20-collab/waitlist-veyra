import type { CardRenderData } from "@/lib/card/render-card";
import type { CardVariant, MemberRole } from "@/lib/domain/types";

export type SceneChapter =
  | "awakening"
  | "hero"
  | "convergence"
  | "audience"
  | "showcase"
  | "join"
  | "verify"
  | "reveal"
  | "complete"
  | "myCard"
  | "suspended";

/**
 * Non-React mutable scene store read inside R3F `useFrame` at 60 FPS
 * without triggering React re-renders on scroll or pointer ticks.
 */
export const sceneStore = {
  chapter: "awakening" as SceneChapter,
  /** 0..1 intro timeline progress */
  introProgress: 0,
  introPaused: false,
  /** 0..1 ScrollTrigger normalized progress for Ch 2 */
  convergenceProgress: 0,
  /** Selected Ch 3 audience role */
  activeRole: "professional" as MemberRole,
  /** 0..1 join wizard step progress (steps 1..5) */
  joinProgress: 0.2,
  /** Active card variant displayed in Ch 4 / Reveal / My Card */
  cardVariant: "professional" as CardVariant,
  cardFlipped: false,
  cardZoom: 0, // -1 (far) .. +1 (close)
  cardDragYaw: 0,
  cardDragPitch: 0,
  /** Card data synced into 3D texture canvas */
  cardData: null as CardRenderData | null,
  /** Reveal sequence timer (0..4.5s) driven inside SceneDirector */
  revealActive: false,
  revealElapsed: 0,
  /** Normalized pointer [-1..1] */
  pointerX: 0,
  pointerY: 0,
  /** Reduced motion override */
  reducedMotion: false,
  /** Scroll offset across homepage 0..1 */
  pageScroll: 0,
  /** Trigger to reset showcase orbit */
  resetCardViewFlag: false,
};

export function setSceneChapter(chapter: SceneChapter) {
  sceneStore.chapter = chapter;
}
