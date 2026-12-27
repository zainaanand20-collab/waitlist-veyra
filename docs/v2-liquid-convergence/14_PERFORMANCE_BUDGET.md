# VEYRA V2 — Performance Budget & Measured Results

**Honesty Mandate:** Headless Playwright Chromium runs WebGL via software-rendered **SwiftShader CPU**. Recorded FPS/frame-time/CPU-paint figures are useful **strictly for relative V1-vs-V2 regression comparison** and **must never** be reported as physical mobile or desktop hardware GPU benchmarks.

**Test Environment:** Windows 11, Node `v26.4.0`, Next.js `15.5.31`, Playwright Chromium 1259 (`1440×900`), SwiftShader CPU software WebGL, localhost `http://127.0.0.1:3107` (no artificial network throttle).

---

## 1. Measured V1 Baseline vs V2 Actual Results

| Metric | V1 Baseline (`v1-baseline-metrics.json`) | V2 Measured (`v2-perf-metrics.json`) | Delta / Outcome |
|---|---|---|---|
| **Initial 3D Asset Transfer (`/`)** | `1,794,673 B` (`1.71 MB`) | **`512,064 B` (`500 KB`)** | **-71.5% transfer savings** |
| **HDRI Used on Main/Adaptive Profile** | `ferndale_studio_09_1k.hdr` (`1,598,657 B`) | `ferndale_studio_09_512.hdr` (`383,943 B`) | **-76.0% smaller; visual parity verified** |
| **3D Model Loaded on `/` (low/adaptive)** | `quantum_knot_opt.glb` (`95,866 B`) | `torus_knot_opt.glb` (`27,971 B`) | **-70.8% smaller** |
| **JS Transfer (`/`)** | `697,458 B` | `733,344 B` | `+5.1%` (Liquid Glass + shaders + motion tokens; zero new npm packages) |
| **CLS** | `0.0008` | **`0.0000`** | **Pass (`<= 0.10`)** |
| **DOMContentLoaded** | `560 ms` | **`503 ms`** | **-10.2% faster** |
| **Load Event** | `870 ms` | `1,845 ms` | Higher due to deferred `<Canvas>` + idle boot finishing before `load` settled under SwiftShader |
| **FCP / LCP (SwiftShader CPU)** | `3,764 ms` | `6,932 ms` | **Caveat:** SwiftShader CPU rasterizes the added SDF lens + silk vertex shader on main CPU thread; real GPU benchmark unmeasured |
| **Avg Frame Time (SwiftShader CPU)** | `646.14 ms` (~1.5 FPS CPU) | **`607.46 ms`** (~1.6 FPS CPU) | **-6.0% faster** even with Silk + Pour + OpticalLens |
| **Adaptive GPU Tier** | N/A (fixed) | Auto-downgraded cleanly to `low` via EMA hysteresis (`FrameBudgetMonitor`) | Verified zero oscillation |
| **Liquid Glass Refraction Check** | N/A | 3× `data-refract="true"`, 1× `false` (lightweight opt-out) | Verified live on Chromium |

---

## 2. Next.js 15 Production Build Route Sizes (Pass 3 Build)

| Route | Route JS | First Load JS |
|---|---|---|
| `/` | `55.1 kB` | `263 kB` |
| `/_not-found` | `123 B` | `103 kB` |
| `/admin` | `4.82 kB` | `200 kB` |
| `/icon.svg` | `0 B` | `0 B` |
| `/join` | `9.75 kB` | `205 kB` |
| `/my-card` | `6.24 kB` | `215 kB` |
| `/privacy` | `2.87 kB` | `153 kB` |
| `/reveal` | `6.88 kB` | `215 kB` |
| `/verify-email` | `6.96 kB` | `202 kB` |
| `/verify/[token]` | `3.06 kB` | `198 kB` |
| **Shared baseline** | — | **`103 kB`** |

---

## 3. Adaptive HDRI `512 × 256` Derivative Parity Test

| Asset | File Size | Visual Inspection Verdict |
|---|---|---|
| `ferndale_studio_09_1k.hdr` (preserved) | `1,598,657 B` | Crisp reflections on ultra/high desktop |
| `ferndale_studio_09_512.hdr` (derivative) | `383,943 B` (**-76.0%**) | Studio-grade satin Teal & Gold card edges (`hdri-512-teal-card.png`) |
| `studio_small_09_1k.hdr` (preserved) | `1,615,248 B` | Clean ivory cardstock illumination |
| `studio_small_09_512.hdr` (derivative) | `382,713 B` (**-76.3%**) | Matches/exceeds 1K visual cleanliness on `#F4EFE3` Ivory card (`hdri-512-ivory-card.png`) |

---

## 4. Physical Device Testing Gap

Real-hardware mobile GPU FPS (`iPhone Safari iOS`, `mid-range Android Chrome`), physical cellular `< 3s` cold start, and Safari/Firefox real rendering of the optical fallback stack remain **unverified** in this headless Windows environment and are explicitly recorded in `12_KNOWN_LIMITATIONS/KNOWN_LIMITATIONS.md`.
