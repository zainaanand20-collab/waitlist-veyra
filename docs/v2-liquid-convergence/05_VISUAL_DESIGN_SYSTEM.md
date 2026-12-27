# VEYRA V2 — Visual Design System

Single source of truth for `src/design/tokens.ts` and `src/app/globals.css`. Consumed identically by Tailwind v4 `@theme`, Three.js PBR materials, GLSL shaders, deterministic 2D Canvas card renderer, and HTML email previews.

---

## 1. Semantic Colour System (Strictly VEYRA Palette)

### 1.1 Approved Brand Core (Locked — `DEC-001`, Zero Arbitrary Hues)

| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#0E1A20` | Primary dark canvas & text on ivory/gold |
| `--color-ink-abyss` | `#091116` | Deepest vignette & closing basin |
| `--color-ink-surface` | `#13232B` | Elevated opaque UI surface (admin/fallbacks) |
| `--color-ink-elevated` | `#182D37` | Secondary surface / active row tint |
| `--color-teal` | `#1F4A5A` | Brand deep teal; secondary ambient wash & Teal card base |
| `--color-teal-deep` | `#12303B` | Deep teal shadow anchor & text accent on ivory |
| `--color-teal-rim` | `#3B778C` | Specular teal edge / Fresnel rim highlights |
| `--color-gold` | `#C9A96B` | Primary Champagne Gold (`DEC-001`); V left stroke, primary CTA |
| `--color-gold-light` | `#EBE0A0` | Light Gold; V right stroke, focus ring, highlight crest |
| `--color-gold-muted` | `#9F834E` | Secondary brass trim, compass rings, low-emphasis rules |
| `--color-ivory` | `#F4EFE3` | Primary light text on dark; Ivory card paper & Ch 4 clearing |
| `--color-ivory-muted` | `#C8C2B4` | Secondary body copy on dark (WCAG AA checked — see §4) |
| `--color-ivory-paper` | `#FAF7F0` | Reading sheet (`/privacy`) & QR backing plate |
| `--color-ivory-edge` | `#E6DEC9` | Subtle edge tone on ivory surfaces |

*(Zero purple, electric blue, neon green, cyan, or SaaS rainbow gradients allowed.)*

### 1.2 Semantic Optical & State Tokens (New in V2)

| Semantic Token | Value | Purpose |
|---|---|---|
| `--bg-primary` | `var(--color-ink)` | Default document & canvas background |
| `--bg-secondary` | `#11252E` | Mid-scroll teal transition base |
| `--bg-ivory-clearing` | `#F0E9DA` | Soft luminous editorial band (`Ch 4` Sunset Scroll peak) |
| `--glass-tint-clear` | `rgba(244, 239, 227, 0.045)` | `LG-01` HTML mirror tint |
| `--glass-tint-teal` | `rgba(20, 48, 59, 0.56)` | `LG-02` floating nav / controls on dark scenes |
| `--glass-tint-teal-strong` | `rgba(14, 26, 32, 0.78)` | `LG-02` high-legibility form/text framing |
| `--glass-tint-ivory` | `rgba(244, 239, 227, 0.68)` | `LG-03` frosted optical planes over light clearing |
| `--glass-tint-adaptive-dark` | `rgba(14, 26, 32, 0.62)` | `LG-04` adaptive nav/dock over dark |
| `--glass-tint-adaptive-light` | `rgba(244, 239, 227, 0.76)` | `LG-04` adaptive nav/dock over ivory clearing |
| `--glass-edge-top` | `rgba(244, 239, 227, 0.28)` | Directional top Fresnel rim |
| `--glass-edge-bottom` | `rgba(201, 169, 107, 0.16)` | Warm champagne lower refraction rim |
| `--glass-edge-subtle` | `rgba(244, 239, 227, 0.13)` | Resting perimeter stroke |
| `--glass-specular` | `rgba(235, 224, 160, 0.42)` | Pointer-tracked optical highlight sheen |
| `--shadow-ambient-glass` | `0 20px 56px -18px rgba(4, 10, 14, 0.58)` | Floating optical separation shadow |
| `--shadow-card-contact` | `radial-gradient(ellipse, rgba(4,10,14,0.52) 0%, transparent 72%)` | Soft card grounding (replaces hard V1 `floorMat`!) |
| `--text-primary` | `#F4EFE3` | High-contrast headings/body on dark |
| `--text-secondary` | `#D2CCBE` | Slightly lifted from V1 `#C8C2B4` for comfortable senior readability over glass |
| `--text-muted` | `#A9B4B8` | Captions, metadata, helper labels (>= 4.5:1 on `#0E1A20`) |
| `--text-on-ivory` | `#0E1A20` | Primary text on Ivory clearing / Privacy sheet |
| `--text-on-ivory-secondary` | `#24424E` | Secondary prose on Ivory clearing (>= 7.2:1 contrast) |
| `--state-selected-bg` | `rgba(201, 169, 107, 0.18)` | Active selector / morphing indicator fill |
| `--state-selected-edge` | `rgba(235, 224, 160, 0.62)` | Active selector optical rim |
| `--state-focus-ring` | `#EBE0A0` | `2px solid`, `3px` offset keyboard focus indicator |
| `--state-success` | `#8EC5B6` (dark) / `#184E43` (light) | Valid verify, verified OTP, active card |
| `--state-warn` | `#EBE0A0` (dark) / `#6E5420` (light) | Draft notice, simulated demo mode, pending state |
| `--state-error` | `#E89A86` (dark) / `#8F2F20` (light) | Form validation, revoked card, offline banner |
| `--state-disabled` | `rgba(200, 194, 180, 0.42)` | Disabled buttons / inputs |

---

## 2. Typography System (Fluid Responsive Scale)

Fonts pinned via `next/font/google` (`display: "swap"`, zero FOIT):
- **Wordmark (`--font-wordmark`):** `Jost` (`300`, `400`) — strictly for `EYRA` wordmark and single-letter `V-E-Y-R-A` monogram.
- **Display / Editorial (`--font-display`):** `Cormorant` (`400`, `500`, `600`, normal & italic) — editorial elegance, generous leading.
- **UI / Interface (`--font-ui`):** `Manrope` (`400`, `500`, `600`, `700`) — navigation, selectors, headings micro-structure.
- **Functional / Forms (`--font-sans`):** `Inter` (`400`, `500`, `600`) — inputs, OTP digits, privacy notice, admin tables, card metadata, error states.

### 2.1 Fluid Type Ramp (Calibrated From V2 §08 Starting Ranges)

| Role | Font | Fluid `clamp()` Size | Line Height | Tracking | Weight | Notes |
|---|---|---|---|---|---|---|
| Display Statement (Ch 6 / Closing) | Cormorant | `clamp(2.75rem, 6.2vw, 6.25rem)` (44–100px) | `0.98` | `-0.022em` | 400 | Deliberate line breaks, italic accent optional |
| Hero Headline (H1) | Cormorant | `clamp(2.5rem, 5.4vw, 5.75rem)` (40–92px) | `0.98` | `-0.02em` | 400 | Mobile stays in 40–52px sweet spot (`38–56px` spec) |
| Section Heading (H2) | Cormorant | `clamp(1.95rem, 4.1vw, 4.15rem)` (31–66px) | `1.04` | `-0.015em` | 400 | Desktop sits within 44–72px; mobile 30–44px |
| Editorial Statement / Step H3 | Cormorant | `clamp(1.55rem, 2.5vw, 2.35rem)` (25–38px) | `1.14` | `-0.01em` | 400 | Never thin/low-contrast |
| Lead / Editorial Body | Manrope | `clamp(1rem, 1.18vw, 1.1875rem)` (16–19px) | `1.62` | `0em` | 400 | Measure capped at `52–62ch` |
| Standard Body / Prose | Inter | `15–16px` (`0.9375–1rem`) | `1.65` | `0em` | 400 | Privacy notice uses `16px / 1.72` |
| Navigation Links | Manrope | `12.5–13px` | `1` | `0.14em` | 500 | Subtle uppercase sparingly — nav + eyebrows only |
| Primary Button Labels | Manrope | `14–15px` | `1` | `0.03em` | 600 | Sentence case for primary CTAs (`Claim your founding card`) |
| Form Labels | Inter | `14px` | `1.4` | `0em` | 500 | High-contrast `#F4EFE3`, never placeholder-only |
| Form Inputs | Inter | `16px` (prevents iOS auto-zoom!) | `1.4` | `0em` | 400 | Minimum `48px` height |
| Numeric IDs (`VYR-000001`, OTP) | Inter | `tabular-nums` | `1.2` | `0.04em` | 500–600 | Crisp column alignment |
| Validation / Error Text | Inter | `13px` | `1.45` | `0em` | 500 | Paired with icon + `role="alert"` |
| Captions / Helper Text | Inter | `13px` | `1.5` | `0.01em` | 400 | Never below `12px` for real reading text (`11px` allowed only for crisp eyebrow labels) |
| Eyebrow Label | Manrope | `11–11.5px` | `1.2` | `0.2em` | 600 | Max 1 per section |

*(All upper-case usage restricted strictly to navigation links, eyebrows, card metadata micro-labels, and status chips. Avoid repeated letter-by-letter animations — only Ch 0 Awakening reveals `E-Y-R-A` gently once.)*

---

## 3. Shape, Radius & Spacing System

Replacing V1's boxy `rounded-[2px]` aesthetic with **smooth optical curvature**:

| Element | V1 Radius | V2 Radius | Rationale |
|---|---|---|---|
| Floating Navigation Bar | `0px` full-width bar | `rounded-full` (desktop pill) / `rounded-3xl` (mobile expanded sheet) | Liquid Glass floating optical capsule |
| Primary / Secondary Buttons | `2px` sharp | `rounded-full` (`9999px`) | Tactile smooth glass droplet feel + clean specular rim |
| Optical Glass Containers (`LG-02`, `LG-03`) | `2px` sharp | `rounded-[28px]` desktop / `rounded-[22px]` mobile | Convex curvature for believable Fresnel edge refraction |
| Form Inputs & OTP Boxes | `2px` sharp | `rounded-[16px]` | Friendly, modern, high-legibility tactile wells |
| Status Chips / Role Tags | `2px` sharp | `rounded-full` | Consistent liquid language |
| Admin Table Container | `2px` sharp | `rounded-[20px]` | Restrained functional polish without excess roundness |
| Physical Membership Card | `38/1012` ratio | `38/1012` ratio (**unchanged**) | Matches PDF p.5 exact physical card geometry |

### Invisible Structural Grid
- **Desktop (`>=1024px`):** 12-column grid, `max-w-[1520px]` editorial frame, `padding-inline: clamp(24px, 5vw, 80px)`, `gap: clamp(20px, 2.5vw, 40px)`.
- **Tablet (`768–1023px`):** 8-column grid, `padding-inline: 32px`.
- **Mobile (`<768px`):** 4-column grid, `padding-inline: 20px`.
- **Decorative 3D bleed:** WebGL canvas spans `100vw × 100dvh` freely beneath the grid; `overflow-x: clip` ensures zero horizontal scrollbar at every viewport from `320px` to `2560px`.
- **Vertical rhythm:** Organic narrative breathing (`clamp(72px, 12vh, 168px)`) rather than identical `min-h-screen` boxed bands.

---

## 4. WCAG 2.2 AA Contrast Verification Targets

| Foreground / Background Pair | Ratio Target | Plan |
|---|---|---|
| `#F4EFE3` (Ivory) on `#0E1A20` (Ink) | `~14.9:1` (AAA) | Primary copy on dark |
| `#D2CCBE` (Lifted Ivory Muted) on `#11252E` (`LG-02` teal glass) | `>= 8.5:1` (AAA) | Secondary copy over tinted glass |
| `#0E1A20` (Ink) on `#C9A96B` (Primary Gold button) | `~7.7:1` (AAA) | Primary CTA text |
| `#0E1A20` (Ink) on `#F0E9DA` (Ivory clearing) | `~13.8:1` (AAA) | `Ch 4` Sunset Scroll peak copy |
| `#24424E` on `#F0E9DA` | `>= 7.5:1` (AAA) | `Ch 4` supporting text |
| `#A9B4B8` on `#0E1A20` | `>= 7.6:1` (AAA) | Captions & metadata |
| `#EBE0A0` on `#1F4A5A` | `>= 7.0:1` (AAA) | Active tab / focus highlights |
| `#E89A86` on `#182D37` | `>= 5.8:1` (AA) | Error alerts on dark |
| `#8F2F20` on `#FAF7F0` | `>= 6.9:1` (AA) | Error alerts on ivory |

*(Actual contrast over composited glass surfaces will be verified directly in screenshots during Phase 13 QA.)*
