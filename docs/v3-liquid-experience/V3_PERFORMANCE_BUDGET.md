# VEYRA V3 — Performance Budget, Actual Telemetry & Hardware Test Protocol

**Date:** 27 December 2026  
**Honesty Rule:** Software-rendered **SwiftShader CPU** benchmarks inside Playwright Chromium NEVER represent real laptop or mobile GPU frame rates. All measured values below are labelled explicitly as **SwiftShader CPU**; **Dell i7-1355U Iris Xe** and **Samsung Galaxy S22** benchmarks remain **unmeasured** until run by the owner.

---

## 1. Root Cause of V2's `FCP/LCP` Regression (Empirically Proven via `diag_v2_perf_and_404.js`)

| Metric | V1 Baseline (SW) | V2 `default` (SW) | V2 `?quality=low` (SW) | V2 `?quality=fallback` (Zero WebGL) |
|---|---:|---:|---:|---:|
| **FCP / FP** | `3,764 ms` | `9,340 ms` *(batch 1: `6,932 ms`)* | `2,008 ms` | `2,212 ms` |
| **Long Tasks Total** | n/a | `2,609 ms` *(canvas not mounted at +8s)* | `8,090 ms` *(1× `4,875 ms` freeze)* | `1,801 ms` |
| **Asset Transfer (`/`)** | `1,794,673 B` | `512,064 B` (−71.5%) | — | — |
| **JS Transfer (`/`)** | `697,458 B` | `733,344 B` | — | — |

**Bottlenecks Removed in V3:**
1. **`GlassSurface.tsx` CPU SDF PNG generation (`~393k` SDF calls + 3× `toBlob` + `new Image` decode)** → replaced with **1 pre-baked `7,122 B` static normal-map PNG** (`/assets/glass/squircle_normal_128.png`, `0 ms` JS CPU!).
2. **3-pass R/G/B `<feDisplacementMap>` `<feBlend mode="screen">`** → replaced with **1 single-pass displacement** strictly on desktop hardware Chromium pills + lightweight CSS dual-tone prism rim!
3. **`OpticalLens.tsx` full-scene offscreen `WebGLRenderTarget` double pass** → retired completely (replaced with single-draw-call `LG-06` flanking optical prism arc shader!).
4. **Heavy `KnotSculpture` (3 GLB meshes)** → retired from Hero composition (archived in `public/assets/models/` with CC BY 4.0 attribution).

---

## 2. Actual Controlled V3 Pass 2 Measurements (SwiftShader CPU — `v3-pass2-report.json` & `v3-qa-report.json`)

| Variant | FCP / FP | DCL | Load | Total Transfer | `/assets/` Transfer | Long Tasks Total | `hasCanvas` at +5.5s | Target Status |
|---|---:|---:|---:|---:|---:|---:|---|---|
| **V1 Baseline (SW)** | `3,764 ms` | — | — | — | `1,794,673 B` | — | — | Reference |
| **V2 `default` (SW)** | `6,932–9,340 ms` | `2,828 ms` | `3,045 ms` | — | `512,064 B` | `2,609 ms` | `false` (+8s) | Reference |
| **V3 Pass 1 `default` (SW)** | `6,888 ms` | `909 ms` | `2,026 ms` | `456,262 B` | `7,422 B` | `6,864 ms` *(1× `6,409 ms`)* | `false` (+4.5s) | Partially improved |
| **V3 Pass 2 `default` (SW)** | **`6,628 ms`** | **`423 ms`** *(6.7× faster vs V2!)* | **`1,994 ms`** | **`456,384 B`** | **`7,422 B`** *(before lazy HDRI)* | `6,679 ms` *(1× `6,194 ms`)* | `false` (+5.5s) | **DCL/transfer beaten; SW FCP still misses `<=1.8s` target due to 1× CPU shader compile** |
| **V3 Pass 2 `?quality=low` (SW)** | **`1,664 ms`** *(vs V2 `2,008 ms`)* | `1,435 ms` | `2,006 ms` | `1,012,296 B` | `106,972 B` | **`3,165 ms`** *(vs V2 `8,090 ms`, −61%!)* | `true` (`tier="low"`) | **PASS (`<=1.8s` FCP!)** |
| **V3 Pass 2 `?quality=fallback`** | **`1,656 ms`** *(vs V2 `2,212 ms`)* | `1,508 ms` | `2,019 ms` | `874,370 B` | `7,422 B` | **`1,730 ms`** *(vs V2 `1,801 ms`)* | `false` (zero WebGL) | **PASS (`<=1.8s` FCP!)** |

**Why V3 Pass 2 `default` still shows `6,628 ms` in SwiftShader:**
- HTML parsing (`DCL`) finishes in **`423 ms`** and `<FallbackStage />` is mounted in the DOM immediately with only `7.4 KB` of `/assets/` downloaded.
- However, once `requestIdleCallback` fires on SwiftShader CPU, Three.js + R3F compiles shaders synchronously on the main thread inside one `6,194 ms` CPU task, delaying Chromium's first composite paint frame.
- On real hardware GPUs (Iris Xe / Adreno / Apple Silicon), shader compilation executes in a fraction of that time — **still, real hardware FCP/LCP/FPS are NOT claimed until verified on the owner's devices below.**

**Production Build Footprint (`next build`, Next.js 15.5.31):**
- `/` `54.1 kB` route / **`263 kB` First Load JS** (shared `103 kB`)
- `/join` `8.68 kB / 204 kB`, `/my-card` `6.24 kB / 215 kB`, `/reveal` `5.76 kB / 214 kB`, `/verify-email` `5.92 kB / 201 kB`, `/admin` `4.82 kB / 200 kB`, `/verify/[token]` `3.14 kB / 199 kB`, `/privacy` `2.82 kB / 153 kB`

---

## 3. Adaptive Quality Tiers (Zero Oscillation)

| Tier | Trigger | Silk Mesh | Optical Glass | HDRI | Post-Processing |
|---|---|---|---|---|---|
| **`ultra`** | Verified hardware desktop GPU (`>=1280px`, `>=8 GB`, not software) | `40×30` | Pre-baked SDF + analytical Fresnel arcs | `1K` (lazy) | Mild clamped Bloom (`threshold: 1.32, intensity: 0.10`) + Vignette |
| **`high`** | Mainstream hardware GPU (incl. Intel Iris Xe / flagship mobile) | `32×24` | Pre-baked SDF (desktop) + analytical Fresnel arcs | `512×256` (lazy) | None (clean tone-mapped sharpness) |
| **`medium`** | Mid-range mobile / software GPU | `24×18` | CSS Fresnel + prism rim (zero SVG filter lag) | `512×256` (lazy) | None |
| **`low`** | Constrained device / `saveData` / EMA `> 34ms` | `14×10` | Clean translucent frosted CSS | Procedural `<Lightformer>` (0 KB) | None |
| **`fallback`** | No WebGL / context lost / `?quality=fallback` | Static SVG | Crisp solid/translucent CSS | None | None |

---

## 4. Real-Device Hardware Verification Checklist (For Owner Testing — Pending)

### A. Dell Laptop — Intel Core i7-1355U / Intel Iris Xe (`1080p` / `60 Hz`, Chrome or Edge)
1. Open Chrome DevTools → **Performance** tab (CPU `1×`, Network `No throttling`, then repeat with `Fast 4G`).
2. Load `http://127.0.0.1:3108` (hard reload `Ctrl+Shift+R`): verify **FCP `< 1.8 s`**, **LCP `< 2.5 s`**, **CLS `< 0.1`**, and no flash when `<FallbackStage />` fades out behind WebGL.
3. Open **Rendering → Frame Rendering Stats**: verify steady frame pacing (`~60 FPS` target) on Hero idle, Ch 1 → Ch 6 scroll, Ch 3 perspective switches, and Ch 5 card drag/flip.
4. Confirm **`data-refract="true"`** on scrolled header pill & hero controls; check text stays razor-sharp with zero shimmering.
5. Check fan/GPU comfort while idling for 60 seconds.

### B. Samsung Galaxy S22 (`120 Hz` AMOLED, Android Chrome)
1. Connect via LAN preview URL or USB `chrome://inspect` remote debugging.
2. Verify headline + `Claim card` CTA appear immediately with hero sculpture framed dead-center above headline.
3. Test thumb scrolling (slow, flick, reverse) across Ch 1 → Ch 6: zero scroll trapping, crisp Ivory Ch 4 sweep, **zero card lingering over footer**.
4. Test touch drag-rotate + rigid flip on Founding Card Studio & Reveal (`44px+` touch targets, crisp readable name).
5. Check 30-second thermal comfort and background-tab pause/resume (no frozen black canvas).
6. Record real observed FPS / FCP / LCP values here once executed.
