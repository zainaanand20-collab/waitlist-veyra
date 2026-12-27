# VEYRA V2 — Performance Budget & Measurement Plan

**Honesty Mandate:** Headless Playwright Chromium runs WebGL through software-rendered **SwiftShader CPU**. SwiftShader FPS/frame-time figures are useful **strictly for relative V1-vs-V2 regression detection** and **must never** be reported as physical mobile GPU benchmarks.

---

## 1. Measured V1 Baseline vs V2 Targets

| Metric | V1 Measured Baseline (Localhost SwiftShader, `1440×900`) | V2 Target | Engineering Lever |
|---|---|---|---|
| **FCP** | `3,764 ms` *(WebGL init stall!)* | **`<= 1,400 ms` local** / **`<= 1,800 ms` throttled** | Defer `<Canvas>` mount via `requestIdleCallback` (`120ms` fallback) so critical HTML headline, CTA, and `FallbackStage` SVG paint immediately! |
| **LCP** | `3,764 ms` | **`<= 2,500 ms`** (target profile) | Same deferred WebGL boot + `next/font` `display: swap` + hero copy painted on frame 0 |
| **INP** | Not yet isolated | **`<= 200 ms`** | Zero React re-renders on pointer/scroll (`sceneStore` + CSS custom props `--mx/--my`); zero SVG displacement on inputs |
| **CLS** | `0.0008` | **`<= 0.10`** (keep `<= 0.02`) | Fixed aspect boxes for Card Studio & SVG progress line; reserved hero slot |
| **Mobile Loading Goal** | Untested on physical cellular | `< 3.0 s` critical usable content (**measured goal**, not pre-claimed!) | Headline, nav, and `Claim your founding card` CTA usable before WebGL finishes booting |
| **Initial JS Transfer (`/`)** | `697,458 B` (~681 KB local) | `<= 500 KB` gzip / `<= 720 KB` uncompressed | Code-split `OpticalLens` & `Postprocessing` cleanly; avoid adding heavy animation packages (reuse existing `gsap`, `motion`, `three`, `r3f`, `drei`) |
| **Initial 3D Assets (`/`)** | `1,794,673 B` (`1.71 MB`) — `ferndale_studio_09_1k.hdr` alone is `1.52 MB` | **`<= 1.50 MB` initial** *(aim `< 300 KB` before deferred HDRI!)* | Instant 0-KB `<Environment>` Lightformers for frame 0; defer `ferndale_studio_09_1k.hdr` until `idle + 1.2s` or Card Studio approach; defer `studio_small_09_1k.hdr` strictly until Ivory card selected |
| **GLB Models** | `quantum_knot_opt.glb` `96 KB` / `torus_knot_opt.glb` `27 KB` | Keep unchanged | Already Meshopt-optimized; never mount both simultaneously |
| **Desktop Frame Rate** | `1.5 FPS` avg (SwiftShader CPU only!) | **60 FPS** target on capable real GPU | Pre-allocated vectors in `useFrame`, `<= 120` motes, single FBO pass (`0.5×`–`0.75×` res) **only** when lens visible in Ch 0/1 & Ch 7 |
| **Mobile Frame Rate** | Untested on real phone GPU | **>= 30–60 FPS** on representative mid-range GPU | `Medium`/`Low` skip FBO refraction RT and bloom; hysteresis downgrade if EMA > `42ms` for `3s` |

---

## 2. Specific Optimization Strategies

1. **Zero Extra Dependencies:** Do NOT install Lenis, Lottie, PixiJS, Spline, or heavy fluid-sim packages — everything builds cleanly on V1's existing `three@0.183.2`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, `gsap@3.15.1`, `motion@15.0.3`.
2. **Deferred Refraction FBO:** `LG-01` `WebGLRenderTarget` updates **only** while `chapter === "awakening" || chapter === "hero" || chapter === "reveal"` and `tier ∈ {"ultra", "high"}` and `!document.hidden`. Zero cost during Ch 2–6 or on `/join`, `/verify-email`, `/my-card`.
3. **Half-Res / Quarter-Res Sampling:** Use `0.75×` RT on `ultra`, `0.5×` RT on `high`.
4. **HDRI Bandwidth Optimization (Phase 12 Experiment):** Test downscaling/compressing `ferndale_studio_09_1k.hdr` (`1.52 MB`) → `512×256` HDR/RGBE or deferring fetch until Card Studio scroll proximity; compare metallic reflection parity side-by-side before keeping!
5. **Single-Canvas Reuse:** Keep persistent `<VeyraCanvas />` mounted across `/ → /join → /verify-email → /reveal → /my-card` so GPU shaders & PMREM maps stay warm across onboarding! Suspend completely on `/admin` and `/privacy`.
6. **Zero Input Jank:** Disable SVG `<feDisplacementMap>` and `backdrop-filter` animation inside typing fields & scrolling admin tables.

---

## 3. Measurement Protocol (Executed in Phase 12 & Documented Honestly)

Record in `10_PERFORMANCE_EVIDENCE/`:
- Machine OS, browser build, Playwright Chromium version, viewport, CPU/network throttle profile, rendering tier (`ultra` / `high` / `medium` / `low` / `fallback`)
- `next build` route First Load JS table
- Localhost resource transfer breakdown (`jsTransferBytes`, `assetTransferBytes`, total gzip estimates)
- `FCP`, `LCP`, `CLS`, `INP` (interaction latency sample on tabs/flip/wizard)
- Frame-time distribution (`p50`, `p95`, `p99` ms) **explicitly labeled** SwiftShader vs hardware GPU
- Explicit **Known Limitation** stating physical mobile device testing (`iPhone Safari` / `mid-range Android Chrome`) was not performed if unavailable in this environment.
