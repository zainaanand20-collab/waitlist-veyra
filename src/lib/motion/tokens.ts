/**
 * VEYRA V2 — Canonical Motion Tokens & Physics Parameters
 * Single source of truth consumed by Motion/React, GSAP ScrollTrigger,
 * CSS custom properties, and R3F `useFrame` damping.
 *
 * Calibrated to founder creative sliders:
 *   Fluidity: 95% | Liquid Transform: 95% | Optical Realism: 95%
 *   Spatial Depth: 85% | Responsiveness: 90% | Environmental: 80%
 *   Speed: 60% | Elasticity: 25% | Visual Intensity: 65%
 */

export const MOTION_DURATION = {
  instant: 0.1,
  micro: 0.2,
  standard: 0.34,
  morph: 0.52,
  spatial: 0.92,
  introSec: 4.6,
  revealSec: 3.8,
  ambientSilkSec: 16.0,
  ambientDriftSec: 24.0,
} as const;

export const MOTION_EASE = {
  /** Standard architectural fluid settle */
  standard: [0.22, 1, 0.36, 1] as const,
  /** Unhurried optical entry */
  entry: [0.16, 1, 0.3, 1] as const,
  /** Crisp clean exit */
  exit: [0.4, 0, 1, 1] as const,
  /** Balanced camera & glass glide */
  liquid: [0.32, 0.72, 0, 1] as const,
} as const;

/** Critically damped / poised springs (Elasticity = 25%, no rubbery bounce) */
export const MOTION_SPRING = {
  magnetic: { stiffness: 260, damping: 30, mass: 0.85 },
  morph: { stiffness: 280, damping: 32, mass: 0.8 },
  step: { stiffness: 220, damping: 28, mass: 0.9 },
  cardFlip: { stiffness: 195, damping: 26, mass: 1.05 },
  lens: { stiffness: 185, damping: 26, mass: 0.95 },
} as const;

/** Exponential damping rates for `k = 1 - Math.exp(-lambda * dt)` */
export const MOTION_LAMBDA = {
  camera: 3.8,
  pointerLens: 7.5,
  cardDrag: 6.0,
  silkDecay: 2.4,
  enterOpacity: 5.5,
  exitOpacity: 11.5,
  sunsetColor: 3.2,
} as const;

/** Frame-rate independent smooth damping helper */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.min(dt, 0.05)));
}
