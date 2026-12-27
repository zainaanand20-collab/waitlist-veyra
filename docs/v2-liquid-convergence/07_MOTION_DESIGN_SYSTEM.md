# VEYRA V2 — Motion Design System & Physics Tokens

**Motion Identity:** Apple-inspired, cinematic, organic, calm, and reversible.  
**Single Source of Truth:** `src/lib/motion/tokens.ts` (consumed by Motion/React, GSAP ScrollTrigger, CSS custom properties, and Three.js `useFrame` damping).

---

## 1. Translating Founder Creative Sliders Into Engineering Parameters

| Creative Preference | Target | Concrete Engineering Translation |
|---|---|---|
| **Motion fluidity** | **95%** | Exponential frame-rate-independent damping (`1 - Math.exp(-lambda * dt)`), velocity carry-over on pointer/drag release, zero hard cuts between chapters, zero `display:none` pops. |
| **Liquid transformation** | **95%** | Domain-warped silk vertex/UV waves, SDF rounded-rect lens morphing, Pour Scroll continuous metallic/liquid fill masks, shared-element `layoutId` pill morphs across selectors & nav. |
| **Spatial depth** | **85%** | Three distinct parallax planes (background Silk + ambient light, midground Quantum Knot / Compass / Card / Paths, foreground optical lens & editorial typography), subtle FOV/camera-Z travel, contact shadows scaling with tilt. |
| **Interaction responsiveness** | **90%** | Direct pointer tracking via mutable store (`sceneStore`, CSS `--mx/--my`) bypassing React reconciliation; `80–120ms` press feedback; interruptible flip & modal transitions. |
| **Environmental motion** | **80%** | Always-alive yet calm low-frequency Silk drift (`14–22s` cycle), slow motes (`<= 120` desktop), gentle `Sunset Scroll` light temperature shifts. Stops gracefully in background tabs & reduced motion. |
| **Optical realism** | **95%** | Fresnel rim lighting, convex UV magnification on `LG-01`, clamped HDR highlights preventing ugly bloom blowouts, calibrated Ferndale/Studio Small HDRIs, brushed micro-normal metal maps. |
| **Animation speed** | **60%** | Unhurried editorial cadence — dignified for retired executives yet crisp enough not to stall younger visitors. Micro UI: `180–260ms`; Spatial moves: `750–1100ms`; Intro: `~3.2s` (skippable); Reveal: `~3.8s` (skippable). |
| **Elasticity** | **25%** | Subtle poised settling, **NO rubbery cartoon bounce**. Slightly overdamped/critically damped springs (`ζ ≈ 0.85–0.94`). |
| **Visual intensity** | **65%** | Restrained champagne gold glow (bloom `intensity: 0.16`, `threshold: 1.28`), refined ripples (`max amplitude 0.035`), generous calm ink negative space. |

---

## 2. Centralised Motion Tokens (`src/lib/motion/tokens.ts`)

### 2.1 Duration Scale

| Token | Duration (ms) | Use Case |
|---|---|---|
| `duration.instant` | `100` (`80–120`) | Button press compression, tap highlight, active ripple spawn |
| `duration.micro` | `200` (`150–250`) | Hover rim glow, focus ring settle, tooltip fade |
| `duration.standard` | `340` (`250–450`) | Dropdowns, toast entry, wizard field expansion, modal open |
| `duration.morph` | `520` (`400–700`) | Shared-element tab pill morph, nav compact/expand, card variant material cross-fade |
| `duration.spatial` | `920` (`700–1200`) | Rigid Book Flip full rotation, camera chapter glide, page-level optical veil transition |
| `duration.cinematic.intro` | `3200` | Ch 0 Awakening two-path convergence into V emblem + E-Y-R-A settle (skippable from `0ms`) |
| `duration.cinematic.reveal` | `3800` | Ch 7 post-OTP liquid convergence → ripple → card unveiling → single sheen pass (`Skip to card` ready) |
| `duration.ambient.silk` | `16000` | Continuous silk wave breath loop |
| `duration.ambient.drift` | `24000` | Slow orbital knot / ambient dust cadence |

### 2.2 Easing Curves

```ts
export const EASE = {
  /** Standard architectural fluid settle */
  standard: [0.22, 1, 0.36, 1] as const,
  /** Unhurried optical entry */
  entry: [0.16, 1, 0.3, 1] as const,
  /** Clean crisp exit without lingering */
  exit: [0.4, 0, 1, 1] as const,
  /** Balanced camera & glass glide */
  liquid: [0.32, 0.72, 0, 1] as const,
} as const;
```

*(Note: Continuous scroll choreography uses **progress-driven linear/smoothstep interpolation** inside `useFrame` + GSAP ScrollTrigger `scrub: 0.65`, never discrete repeated easing triggers that stutter when direction reverses.)*

### 2.3 Spring Physics (Calibrated for Elasticity = 25%)

```ts
export const SPRING = {
  /** Tactile buttons, magnetic CTA return */
  magnetic: { stiffness: 260, damping: 30, mass: 0.85 },
  /** Shared-element nav & audience pill morph */
  morph: { stiffness: 280, damping: 32, mass: 0.8 },
  /** Wizard step cross-glide */
  step: { stiffness: 220, damping: 28, mass: 0.9 },
  /** Rigid Book Flip card rotation (velocity-preserving) */
  cardFlip: { stiffness: 195, damping: 26, mass: 1.05 },
  /** Hero optical lens lag */
  lens: { stiffness: 185, damping: 26, mass: 0.95 },
} as const;
```

### 2.4 WebGL Exponential Damping Lambdas (`k = 1 - Math.exp(-lambda * dt)`)
- Camera position / look-at: `lambda = 3.8` (smooth glide, zero snap on rapid scroll)
- Pointer parallax & optical lens lag: `lambda = 7.5` (silky magnetic feel)
- Card drag inertia: `lambda = 6.0` (tactile momentum)
- Silk wave pointer disturbance decay: `lambda = 2.4` (soft settling fabric)
- Pond ripple radial expansion speed: `1.65 units/s`, exponential decay `1.35 / s`, max 4 concurrent ripples
- Material/opacity chapter fades: `lambda = 5.5` entering, `11.0` exiting (prevents V1 ghost bleeds!)

---

## 3. Single Authoritative Animation Controller Rule

To prevent conflicting animation libraries fighting over the same DOM or GPU properties:
- **DOM layout / shared-element morphs / wizard steps / modals:** owned exclusively by **Motion (`motion/react`)** (`<MotionConfig reducedMotion="user">`).
- **Continuous scroll progress (`0..1` global & per-chapter):** owned exclusively by **GSAP ScrollTrigger** writing scalar values into `sceneStore` (zero React state churn during scroll!).
- **3D transforms, camera, shader uniforms, HDRI transitions, Flashlight grazing light, rigid Card flip inertia:** owned exclusively by **R3F `SceneDirector` & object `useFrame` hooks** reading `sceneStore`.
- **Micro-hover rim sweeps & focus rings:** pure **CSS transitions** driven by tokens.
- **No overlapping controllers:** GSAP never animates a React-controlled `motion.div` transform, and `motion/react` never mutates Three.js refs.

---

## 4. Interruptibility & Reversibility Guarantees

1. **Fast scrolling:** `sceneStore.pageScroll` and per-chapter progress are always pure continuous functions of scroll position (`0..1`). Rapid jumps automatically smoothly damp the camera without locking or skipping chapters.
2. **Reverse scrolling:** Scrolling upward smoothly unwinds `Pour Scroll` fill level, reverses `Sunset Scroll` tinting back toward Ink, and restores prior camera framing with zero sudden reset.
3. **Mid-flip card clicks:** Clicking *Flip* twice rapidly reverses `targetFlipAngle` smoothly from current interpolated angle (zero jump back to `0°`).
4. **Rapid audience tab switching:** Morphing `layoutId` indicator redirects mid-flight; `AudienceCompass` smoothly re-targets yaw angle; role-tinted `Sunset Scroll` blend glides seamlessly.
5. **Tab visibility / offscreen suspension:** `document.visibilitychange` pauses `useFrame` timers and Ambient drifts so returning visitors never experience a giant `dt` teleport (`dt` always clamped `<= 0.05s`).
6. **Reduced motion (`prefers-reduced-motion: reduce`):** Removes camera sway, Silk continuous deformation, Pond Ripples, and Magnetic pull; swaps Ch 0 & Ch 7 to crisp immediate states (`<= 250ms` fades); retains full `Pour Scroll` static visual progression and complete functionality.
