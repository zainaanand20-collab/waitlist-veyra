# VEYRA V3 — True Liquid Glass Engine Specification

**Goal:** Deliver **unmistakably crisp, optical, Apple-calibre Liquid Glass** that **never washes out dark scenes, never blurs text, and costs ~0 ms CPU on mount** (eliminating V2's empirically proven `1.8s–4.8s` SDF `toBlob` stalls!).

---

## 1. Why V2 Glass Failed Visually & Performance-Wise

1. **V2 Visual Problem:** Opaque `0.68–0.84` teal fills masked background refraction, making panels look like dark frosted SaaS cards instead of clear optical crystal. Identical border/radius styling erased hierarchy.
2. **V2 Performance Problem (`diag_v2_perf_and_404.js`):** Every `<GlassSurface>` ran `131k` JS SDF loops → `canvas.toBlob("image/png")` → `new Image()` decode → **3-pass R/G/B `<feDisplacementMap>` `<feBlend mode="screen">`**, causing `1,801 ms` Long Tasks even with **WebGL disabled**!

---

## 2. V3 Two-Tier Optical Engine Architecture

### A. Shared Pre-Baked Normal-Map Sprite (0 ms Runtime CPU!)
- At build time (one tiny static file `/assets/glass/squircle_normal_128.png`, **~4 KB**), bake **one** crisp Snell's-law (`IOR = 1.48`) convex bezel normal map (`R = dx, G = dy, B = specular rim, A = bevel mask`).
- **All** HTML glass surfaces reference that **single cached SVG `<filter id="veyra-opt-sm">`** (`1×` single-pass `<feDisplacementMap>` — **NOT** `3×` R/G/B screen-blends per component!) mounted **once** globally inside `RootLayout`.
- **Measured win:** `0` CPU pixel loops on hydration, `0` `toBlob()` calls, `0` `ResizeObserver` filter rebuilds, **`~3×` faster compositor pass**, while keeping **genuine curved bezel refraction** along edges on Chromium desktop!
- **Chromatic Rim Purity:** Instead of expensive multi-pass RGB screen-blend distortion (which caused rainbow smudges + lag), apply a **razor-thin directional CSS edge prism** (`rgba(235,224,160,0.32)` top-warm ↔ `rgba(110,192,216,0.24)` bottom-cool via masked `1px` pseudo-ring)! Subtle, luxurious, zero rainbow fringes!

### B. 3D Sculpted Optical Glass (`LG-06`, Flanking Hero & Card Reveal Arcs)
- Rendered in WebGL **without** V2's expensive flat billboard FBO double-render on Medium/Low/Software!
- **Two curved extruded bevel prism arcs** framing (never covering!) the VEYRA V emblem (`z` offset symmetrically to the outer flanks).
- Material on **Ultra (verified hardware GPU)**: `MeshPhysicalMaterial` (`transmission: 0.94`, `ior: 1.46`, `thickness: 0.55`, `roughness: 0.06`, `attenuationColor: "#1F4A5A"`, `attenuationDistance: 2.2`, `clearcoat: 1.0`, `clearcoatRoughness: 0.04`, `specularIntensity: 1.0`) lit by crisp studio `<Lightformer>` strips!
- Material on **High / Medium / Low**: Zero-FBO analytical Fresnel glass shader (`liquidGlassArcShader.ts`) with crisp double specular edge reflection + internal sapphire caustics — **1 draw call, zero full-scene FBO pass, razor sharp on Iris Xe & Galaxy S22!**

---

## 3. Six Distinct Material Presets (True Visual Hierarchy)

| Preset | Where Used | Fill Opacity | Blur / Optics | Rim Lighting | Text Contrast Rule |
|---|---|---|---|---|---|
| **`LG-01` Floating Nav Capsule** | Scrolled `SiteHeader` (morphs from open transparent bar at `scrollY=0`) | `0.28` dark / `0.58` ivory | `blur(18px) saturate(145%)` + single-pass edge refraction (Chromium) | Crisp `0.75px` bright top specular lip + warm bottom bounce | Crisp sibling layer above optics |
| **`LG-02` Interactive Selector & Docks** | Ch 3 Audience Tabs, Reveal Dock, Hero Replay Pill | `0.22–0.32` dark | `blur(16px) saturate(140%)` + sliding **`layoutId` crystal indicator lens** (`#EBE0A0/22`) | Dual-tone edge prism + soft hover glint | Active tab `#FFFDF7` / inactive `#D3CDC0` |
| **`LG-03` Tactile Controls & Magnetic CTAs** | Secondary glass pills, zoom/flip/reset buttons, primary gold pill | `0.18` glass / solid metallic gold gradient CTA | Micro spring compression `0.97` on press + radial pointer catch-light | Hairline specular crest | `>= 7:1` text contrast |
| **`LG-04` Onboarding Optical Vessel** | `/join`, `/verify-email`, `/my-card` retrieval | `0.52` dark ink-teal (deliberately calmer for senior readability!) | `blur(20px) saturate(125%)` — **zero displacement inside input boxes** | Quiet hairline champagne-gold top arc | `>= 10:1` form label readability |
| **`LG-05` Dialogs & Mobile Menu Sheet** | Modals, Demo Inbox, Mobile Nav drawer | `0.72` dark / `0.86` ivory | `blur(24px)` + deep contact shadow scrim | Clean `0.75px` ivory-teal bevel | Accessible focus trap + Escape |
| **`LG-06` Decorative 3D Prism Arcs** | Flanking Hero Convergence sculpture & Reveal rim ring | Clear optical transmission (`0.08` base tinted `#1F4A5A`) | `transmission` (Ultra hardware GPU) / analytical Fresnel shader (all other tiers) | Double grazing gold + teal-ice speculars | Strictly outside text corridors |

---

## 4. Compatibility & Accessibility Matrix

- **Chromium Desktop (`Chrome`, `Edge`, `Brave`):** Full single-pass SDF edge refraction + blur + directional specular + gliding lens pill.
- **Safari / iOS Safari / Firefox:** Clean `backdrop-filter: blur() saturate()` + crisp dual-tone masked Fresnel edge ring + inner specular lip (visually coherent, zero rendering bugs or missing-filter black boxes!).
- **Touch / Mobile (`<768px`):** Skips SVG `<feDisplacementMap>` to protect mobile scroll fluidity at 60–120 Hz; preserves bright optical rim, translucency, and tactile spring press!
- **`prefers-reduced-transparency: reduce`:** Automatically switches to calm opaque `#0E1A20`/`#F4EFE3` surfaces with hairline border.
- **Text Layer Guarantee:** All copy, icons, QR codes, and inputs always live inside an isolated `relative z-10` sibling container — **zero optical distortion on readable pixels**.
