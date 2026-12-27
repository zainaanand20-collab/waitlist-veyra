# VEYRA V2 — Liquid Glass Optical Material Specification

**Hard Engineering Rule:** A flat translucent rectangle with `backdrop-filter: blur(...)` is **NOT** Liquid Glass. VEYRA V2 implements authentic optical behaviour using physically inspired WebGL shaders & SDF refraction where supported, paired with explicitly documented lightweight SVG/CSS optical fallbacks for non-WebGL or functional DOM contexts. We never misrepresent CSS approximations as physically accurate refraction.

---

## 1. Optical Characteristics Checklist

Every true Liquid Glass surface (`LG-01`..`LG-03`) aims for:
1. **Convex optical profile** (signed-distance-field rounded rectangle thickness curve, flat/gentle interior, curved refractive bezel rim).
2. **Background refraction & subtle magnification** (normal-bent UV lookup of the underlying WebGL scene render target / silk canvas).
3. **Fresnel rim reflection** (`F0 + (1 - F0)(1 - N·V)^5`, tinted gently warm gold on top/sun side and cool teal-ivory on opposite rim).
4. **Restrained chromatic dispersion** (subtle RGB channel UV offset strictly along steep bevel normals — never rainbow fringes).
5. **Internal scattering glow** (soft edge-weighted subsurface teal/ivory bounce approximating thick glass depth).
6. **Pointer-responsive deformation & travelling specular sheen** (damped tilt/ripple impulse without hurting readability).
7. **Context-aware tinting** (adapts smoothly as `Sunset Scroll` shifts between Ink, Deep Teal, and Ivory clearing).

---

## 2. Five Material Presets (`LG-01` – `LG-05`)

All numeric parameters below are **calibrated starting values** subject to visual tuning inside Phases 3–13.

### `LG-01` — Clear Optical Glass (True WebGL Shader / Transmission)
- **Use:** Interactive Hero optical lens (`Ch 1`), subtle floating lens ring near Ch 7 Reveal convergence.
- **Rendering:** Custom WebGL SDF refraction lens (`liquidGlassShader.ts`) sampling an offscreen scene render target (`FBO` / `MeshTransmissionMaterial` or half-res refraction RT depending on quality tier — see [10_SHADER_AND_RENDERING_ARCHITECTURE.md](./10_SHADER_AND_RENDERING_ARCHITECTURE.md)).
- **Starting Parameters:**
  - `IOR`: `1.46` (range `1.40–1.52`)
  - `roughness`: `0.06` (`0.04–0.14`)
  - `transmission`: `0.96` (`0.90–1.00`)
  - `thickness`: `0.42` (world units; SDF bezel curve exponent `2.8`)
  - `magnification`: `1.045` (gentle convex zoom; never warps text underneath!)
  - `chromaticAberration`: `0.012` (subtle edge-only split along bevel normal; `0` on interior!)
  - `fresnelPower`: `3.8`, rim colour mix `#F4EFE3` → `#EBE0A0` (0.28)
- **Fallback (Low / Fallback tier):** Calibrated SVG `<feDisplacementMap>` ring or layered crisp CSS inner-bevel highlight — explicitly labelled an approximation in code/docs.

### `LG-02` — Tinted Teal Glass (Nav / Selectors / Framed Containers)
- **Use:** Desktop floating nav pill (`scrolled` dark mode), Ch 3 audience selector + active morph pill, Ch 5 Card Studio control dock, `/join` wizard frame, `/verify-email` OTP well, `/my-card` editor panes, `/verify/[token]` verification card.
- **Rendering:** Multi-layer optical stack:
  1. Underlying backdrop blur (`18px`–`24px`, `saturate(135%)`)
  2. Optional Chromium SVG `<feDisplacementMap>` bezel refraction filter (`scale: 12–18`, edge-masked radially so text inside stays 100% sharp!) — feature-detected (`CSS.supports`) with clean fallback on WebKit/Firefox
  3. Deep teal tint fill (`rgba(16, 38, 48, 0.58)` → `0.78` on dense forms)
  4. Inset specular directional borders (`1px` gradient border bright top-left `#F4EFE3/30` → warm lower-right `#C9A96B/18`, inner top hairline `inset 0 1px 0 rgba(255,250,235,0.22)`)
  5. Pointer-tracked radial specular sheen (`--mx`, `--my` CSS custom properties updated via `rAF`, opacity `0` at rest on touch)
  6. Soft multi-stop ambient depth shadow (`0 24px 60px -20px rgba(4,10,14,0.62)`)
- **Starting Parameters:** Blur `20px`, Tint `#12303B` at `0.58–0.76` opacity, Saturation `1.32`, Edge highlight `0.28`, Bezel refraction scale `14px` (outer `14%` ring only).

### `LG-03` — Ivory Optical Glass (Light Editorial Beats)
- **Use:** Adaptive navigation pill over `Ch 4` Ivory clearing, subtle floating editorial chips on light sections, `/privacy` optional soft glass header accent bar.
- **Rendering:** Same optical architecture as `LG-02` with warm ivory-frosted tint (`rgba(244, 239, 227, 0.72)`), dark Ink inner contrast edge (`rgba(14, 26, 32, 0.08)`), crisp pure-white top specular rim (`rgba(255, 255, 255, 0.78)`), and softer shadow (`rgba(14, 26, 32, 0.14)`).
- **Starting Parameters:** Blur `18px`, Tint `#F4EFE3` at `0.72` opacity, Saturation `1.18`, Edge distortion `8px`, Text `#0E1A20`.

### `LG-04` — Functional Adaptive Glass (Low GPU Overhead UI Controls)
- **Use:** Secondary/ghost pill buttons, dropdown menus, dialogs/modals, V-progress bar dock, mobile nav drawer, `/admin` header & filter bar, `/privacy` sticky nav.
- **Rendering:** Zero SVG displacement inside inputs/tables (keeps typing, scrolling, and screen readers razor-fast). Uses calibrated layered tint + subtle inner top/bottom bevel highlights + pointer radial highlight + high-contrast WCAG AA backdrop guarantee.
- **Starting Parameters:** Blur `12–16px` (or solid elevated `#13232B/94` on `Low` / `prefers-reduced-transparency`), Opacity auto-swaps between dark (`0.68`) and ivory (`0.84`) modes via `Sunset Scroll` context attribute (`data-surface="dark" | "ivory"`).

### `LG-05` — Liquid Gold (Narrative Streams & Emblem Transitions)
- **Use:** Ch 0 converging streams, Ch 2 & Ch 4 `Pour Scroll` gold trajectories, Ch 7 Reveal convergence & single sheen pass, VEYRA V bevel highlights.
- **Rendering:** Upgraded WebGL custom shader (`liquidGoldShader.ts`) combining:
  - Flow-aligned simplex noise undulation along tube/spline tangent
  - Brushed micro-normal roughness (`Metal048B` texture on capable tiers)
  - Travelling anisotropic champagne-gold specular band (`#C9A96B` core → `#EBE0A0` crest → `#FFF7DF` grazing micro-glint clamped `< 1.18` to prevent bloom blow-out!)
  - Fresnel rim blending softly toward Ivory at grazing angles
  - Smooth `uDrawProgress` & `uPourFill` masking (zero popped geometry).
- **Starting Parameters:** `metalness: 0.92`, `roughness: 0.22–0.32`, `emissiveIntensity: 0.18–0.30` (significantly calmer than V1 hotspot dots), peak HDR clamp `1.22` (bloom threshold `1.28`).

---

## 3. Complete Interactive State Matrix

Applied across reusable components (`<GlassSurface />`, `<GlassButton />`, `<GlassNav />`, `<GlassTabPill />`):

| State | Visual & Optical Response | Timing / Spring |
|---|---|---|
| **Resting** | Calm directional rim highlight, subtle internal tint, balanced depth shadow | — |
| **Pointer Proximity** (desktop) | Soft radial specular sheen (`--mx/--my`) glides smoothly under pointer within `120px` radius; faint rim brightening | Instant `rAF` damp (`k = 0.18`) |
| **Hover** | Subtle elevation, scale `1.015`–`1.03` (buttons only; panels stay `1.0`), edge highlight `+12%` opacity, slightly crisper bevel rim | `220ms cubic-bezier(0.22, 1, 0.36, 1)` |
| **Pressed / Active** | Tactile compression `scale(0.97)` (range `0.96–0.985`), inner shadow tightens, subtle optical sheen flash | `100ms` down, `320ms` spring recover |
| **Focused (Keyboard)** | Crisp `2px solid #EBE0A0` ring with `3px` offset (`focus-visible`), never suppressed | Immediate |
| **Selected** | Shared-element morphing `LG-02` + champagne-gold tinted pill (`layoutId`), edge glow `#EBE0A0/60` | `420ms` spring (`stiffness: 260, damping: 30`) |
| **Expanded / Collapsed** | Smooth height/clip morph with inner opacity stagger (`mobile nav`, `CardExportModal`, `DemoInbox`) | `360–460ms` `cubic-bezier(0.22, 1, 0.36, 1)` |
| **Loading** | Calm breathing gold hairline sweep across inner rim + spinner (no flashy skeletons) | `1.8s` gentle loop |
| **Disabled** | Desaturated tint, no magnetic/hover response, opacity `0.48`, `cursor: not-allowed` | Immediate |
| **Error** | Warm terracotta edge tint (`#E89A86/60`), calm single horizontal micro-settle (`±5px`, zero violent shake) | `260ms` |

---

## 4. Browser Compatibility & Readability Guardrails

- **Feature detection:** Wrap SVG `<feDisplacementMap>` backdrop filter in `@supports (backdrop-filter: url(#x))` and restrict to **Chromium desktop on `Ultra`/`High` tiers**; Firefox and Safari gracefully render layered Fresnel rim + `backdrop-filter: blur(20px) saturate(135%)` + pointer specular sheen (preventing Safari compositor glitches!).
- **Sharp text guarantee:** Text content is **always** placed in a sibling layer *outside* any SVG displacement filter or WebGL refraction quad. Zero blurry labels, zero warped form inputs, zero distorted QR codes.
- **Reduced transparency:** Respect `@media (prefers-reduced-transparency: reduce)` by raising `LG-02`/`LG-03`/`LG-04` opacity to `>= 0.94` opaque tint.
- **Touch targets:** All interactive glass controls maintain `min-height: 44px`, `min-width: 44px`.
- **Single-purpose restraint:** Glass is applied to navigation, key interactive controls, hero lens, and floating wizard wells — **NOT** around every paragraph of prose!
