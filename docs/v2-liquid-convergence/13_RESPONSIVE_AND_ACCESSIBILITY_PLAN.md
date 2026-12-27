# VEYRA V2 — Responsive Design & Accessibility Plan

---

## 1. Responsive Breakpoint & Framing Matrix (`320px` → `2560px`)

No horizontal overflow (`overflow-x: clip`), dynamic viewport units (`100dvh`), safe-area insets (`env(safe-area-inset-*)`), zero hover-only controls.

| Viewport Width | Category | Layout & Nav Treatment | 3D Camera / Scale Adaptation | Optical Glass Tier |
|---|---|---|---|---|
| `320 × 568` | Compact Mobile | Tighter horizontal padding (`16px`), stacked buttons (`min-h-[48px]`), hero H1 `~36–40px`, wordmark `18px`, mobile menu sheet | `zMul = 1.48`, emblem framed cleanly in upper clear sky *above* headline (fixes V1 `mobile-02` overlap!) | `Low` / `Medium` (`LG-04` lightweight) |
| `360 × 800` | Standard Android | Single-column fluid flow, `px-5`, `Claim card` compact capsule CTA + `44px` menu button | `zMul = 1.42`, Card Studio slot `280px` above controls | `Medium` / `Low` |
| `390 × 844` | Modern iPhone | Balanced hero breath, compass centered above copy, Card Studio card fades cleanly when scrolled past (fixes V1 `mobile-07` bleed!) | `zMul = 1.34`, `posY` offsets keep objects clear of text | `Medium` / `High` |
| `430 × 932` | Large Mobile | Spacious typography (`44px` hero), comfortable single-thumb action dock on `/reveal` | `zMul = 1.28` | `High` / `Medium` |
| `768 × 1024` | Tablet Portrait | 8-column grid; **fixes V1 `v1-tablet-768-hero` badge collision** (`tagline` clears badge cleanly in separate flex row!) | `zMul = 1.18`, Card Studio side-by-side or balanced vertical | `High` |
| `1024 × 768` | Tablet / Small Laptop Landscape | **Fixes V1 `v1-tablet-1024-hero` bottom clipping** (removes `md:mt-[32vh]` spacer; flex-aligned vertically within `100dvh`) | `zMul = 1.06`, floating desktop nav capsule | `High` |
| `1280 × 720` | Compact Laptop | Full floating pill nav, asymmetric hero, `max-w-[1200px]` inner framing | `zMul = 1.02` | `High` / `Ultra` |
| `1440 × 900` | Primary Desktop | Full editorial negative space, `LG-01` optical lens + `Silk Page` + `Pour Scroll` + `Flashlight` | Baseline `1.0×` calibration | `Ultra` / `High` |
| `1920 × 1080` | Large Desktop | `max-w-[1520px]` editorial frame while WebGL Silk/Pour bleed edge-to-edge | Slightly wider FOV feel, gentle lens radius cap | `Ultra` |
| `2560 × 1440` | Ultrawide / QHD | Editorial copy capped comfortably (`58–62ch` line length); optical world fills canvas without stretching card | Card max apparent scale clamped to prevent pixelation | `Ultra` |

*(Also verify landscape mobile `844×390` to confirm header + hero CTA fit cleanly without trapping scroll!)*

---

## 2. WCAG 2.2 AA Accessibility Commitments

- **Contrast:** Every text/background pair verified `>= 4.5:1` (`>= 3:1` large display) including text composited over `LG-02`, `LG-03`, and `LG-04` glass surfaces. Secondary text lifted to `#D2CCBE` on dark teal glass.
- **Keyboard Operation & Focus:**
  - Logical DOM tab order across header, Pause/Skip, audience `tablist` (Arrow keys), Card Studio controls (Flip/Zoom/Reset), 5-step wizard, OTP wells (Arrows/Backspace/Paste), modals (`Escape` + focus trap + return focus to trigger!), admin table.
  - Visible `2px solid #EBE0A0` (`outline-offset: 3px`) focus ring on dark; `#1F4A5A` high-contrast focus ring on light (`Ch 4` Ivory clearing & `/privacy`).
  - Skip-to-content link (`#main-content`) visible on keyboard focus.
- **Semantic Structure & ARIA:** Proper single `<h1>` per route, landmark regions (`<header>`, `<nav>`, `<main>`, `<footer>`), `role="tablist"`/`role="tab"`/`role="tabpanel"` for Ch 3 audience selector, `role="progressbar"` on converging-V wizard indicator, `role="alert"` / `aria-live="polite"` for errors & toasts, `aria-hidden="true"` on decorative WebGL canvas & lens.
- **Older-User Readability:** Minimum `16px` form inputs, generous `48px` input heights, `44px` minimum interactive touch targets, plain English (no raw `age_group` or `Opaque Token` jargon), calm pacing (`60%` speed, zero flashing or scramble text).
- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - `<MotionConfig reducedMotion="user">` wraps the app.
  - Camera parallax, Silk continuous warping, Pond Ripples, Magnetic Button pull, and continuous ambient motes **disabled**.
  - Awakening & Reveal switch to crisp immediate compositions (`<= 250ms` opacity fade) with full card interactivity & exports intact.
- **Reduced Transparency (`prefers-reduced-transparency: reduce`):** Raises `LG-02`/`LG-03`/`LG-04` tint opacity to `>= 0.94` opaque surface for maximum legibility.
- **No-WebGL Fallback:** Static sculpted SVG V + teal/ivory architectural veil (`FallbackStage.tsx`) ensures **100%** of copy, navigation, registration, OTP, card PNG downloads, QR verification, privacy, and admin work without WebGL.
