# VEYRA V3 — Responsive & Dedicated Mobile Spatial Strategy

**Core Mandate:** Mobile is **not** a shrunk desktop scene. Every viewport class receives **analytically calculated camera frustum coordinates** (`FOV`-derived NDC bounding boxes!) so sculptures, headlines, CTAs, and physical cards never clip, overlap, or leave awkward dead voids.

---

## 1. Four Dedicated Framing Profiles (`src/scene/framing.ts`)

Instead of scattered `isMobile ? ... : ...` magic numbers across 6 files, V3 centralizes **all** camera, sculpture, and scale bounds inside one pure tested helper:

| Profile | Viewport Rule | Hero Sculpture Lane | Card Studio Lane | Navigation Mode |
|---|---|---|---|---|
| **`desktop`** | `width >= 1024px` | Right third (`x_ndc: +0.08..+0.88`, `scale` derived from `fov` + `aspect`) | Right `56%` (`x_ndc: -0.05..+0.88`, min `8%` right margin) | Full-width airy → scroll-morphing `52px` pill |
| **`tablet`** | `640px <= width < 1024px` | Upper-right / split upper sky (`scale * 0.78`), zero collision with headline | Centered upper stage (`64%` viewport width) above controls | Compact pill bar + drawer if `<1024px` |
| **`mobilePortrait`** | `width < 640px && height > 500px` | **Dedicated top showcase band** (`y_ndc: +0.18..+0.78`, safely below `76px` header & above headline!) | **Full-width centered hero card** (`78–84%` viewport width — large, readable, crisp!) | Compact top bar (`Logo` + `Claim` + `Menu`), `24px` rounded menu sheet |
| **`mobileLandscape`** | `height <= 500px` | **Far-right accent position** (`x_ndc: +0.35..+0.92`), mobile top spacer hidden so headline + CTA fit 100% inside `390px` tall viewport! | Side-by-side compact split (card left, buttons right) | Ultra-compact `46px` header, reduced `pt-16` |

---

## 2. Breakpoint Verification Matrix (11 Widths + Orientations)

Every breakpoint must pass **`0px` horizontal overflow AND intentional visual composition review**:
- `320×568` (SE small portrait — verify hero CTA visible or crisp 1-scroll access, zero header clash!)
- `360×800` (compact Android)
- `390×844` (iPhone / modern mid-range)
- `414×896` (Plus / Max — **note V3 prompt specifically requests 414px!**)
- `768×1024` (iPad portrait)
- `1024×768` (iPad landscape / small laptop)
- `1280×720` (HD laptop)
- `1440×900` (primary design reference)
- `1920×1080` (Full HD desktop)
- `2560×1440` (QHD ultrawide — max editorial content container `1440–1560px` centered gracefully while Silk backdrop spans full bleed!)
- `844×390` (mobile landscape)

---

## 3. Touch, Accessibility & Safe-Area Details

- **Touch targets:** Minimum `44×44px` on every interactive pill, flip/zoom button, tab, and mobile link.
- **No hover-only UI:** Drag rotate, Flip button, Zoom +/−, and Reset work natively on touch screens; Magnetic pull disabled cleanly on `(pointer: coarse)`.
- **Dynamic viewport units:** `min-h-[100dvh]` + `env(safe-area-inset-top/bottom)` prevents iOS/Android URL-bar clipping.
- **Contrast verified dynamically:** Check dark-ink-on-ivory (`>= 9:1`) AND white-on-sapphire (`>= 12:1`) AND gold accent labels (`#EBE0A0` on dark, darkened `#7A6032` on ivory for small text AA!).
- **Fallback Modes:** `prefers-reduced-motion: reduce`, `prefers-reduced-transparency: reduce`, and WebGL-disabled / context-lost (`FallbackStage` crisp CSS/SVG sculpture match-frame).
