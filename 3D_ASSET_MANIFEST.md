# VEYRA — 3D Asset Manifest & Optimization Pipeline

All external assets are **verified from official sources, license-checked, and staged locally** under `assets-source/` (excluded from runtime bundle). Zero runtime hotlinks or third-party model embeds are used. Optimized runtime files will be written to `public/assets/` during Phase 1/3 implementation.

> **Excluded Local Asset Notice:** `Downloads/alien_neuron_network_core.glb` belongs to an unrelated project and is **strictly excluded** (per prompt §5 & §18: no neural brain model or reused brand identity).  
> **Raw 4K EXR Master Backups:** `Downloads/ferndale_studio_09_4k.exr` (82,133,131 bytes) and `Downloads/studio_small_09_4k.exr` (18,542,321 bytes) were left untouched in Downloads as offline archival masters. Web-appropriate **1K `.hdr`** files were downloaded from Poly Haven's official CDN and verified by MD5 checksum.

---

## 1. Acquired External Assets

### Asset A — Quantum Knot (Primary Abstract Sculpture — Desktop / High Tier)
- **Source URL:** `https://sketchfab.com/3d-models/quantum-knot-18ca4240a5b141aca4b160285251b365`
- **Creator:** CG Lads (`https://sketchfab.com/CGlads`)
- **License:** **CC-BY-4.0** (`http://creativecommons.org/licenses/by/4.0/`) — verified inside GLB `asset.extras.license`. **Attribution required** (footer/credits & docs).
- **Local Source File:** `assets-source/models/quantum_knot.glb`
- **SHA-256 (prefix):** `dd6c388b30462a6e`
- **Raw Size:** `4,652,000 bytes` (~4.44 MiB) | `gzip -9`: `2,728,777 bytes` (~2.60 MiB)
- **Generator / Format:** glTF 2.0 binary (`Sketchfab-16.72.0`), `extensionsUsed: ["KHR_materials_emissive_strength"]`, `extensionsRequired: []`
- **Verified Geometry Inspection:**
  - `nodes: 12`, `meshes: 4`, `materials: 4`, `textures: 0`, `images: 0`, `animations: 1` (`Take 001`)
  - **Total raw:** `96,480` vertices / **`192,960` triangles** (`4 × 48,240` tris)
  - Bounds (each mesh): min `[-44.53, -40.70, -28.24]`, max `[31.90, 40.70, 28.24]` (raw Sketchfab/FBX units; normalize to radius `~1.8` world units)
  - Attributes: `POSITION`, `NORMAL` (**no UVs** — great for procedural/triplanar PBR or shader-based ribbons!)
  - **Glow Audit Result:** All original glow is **purely glTF `emissiveFactor` + `KHR_materials_emissive_strength: 5.0`** (NO Blender-only nodes, NO baked textures). Materials are neon purple/red, orange, green/cyan, and yellow — **all 4 must be completely overridden in Three.js** with VEYRA's `#C9A96B`, `#EBE0A0`, `#1F4A5A`, and `#F4EFE3` materials.
  - **Critical Optimization Discovery:** MD5 hash of all 4 meshes' `POSITION` buffers is **100% identical** (`878e09f8d9068b7ff4b241873f667e63`)! The 4 meshes (`Shape`..`Shape003`) are simply identical copies phase-shifted by `0.2333 s` (`0.0`, `0.2333`, `0.4667`, `0.7000`, duration `~5.53 s` each).
- **Planned Optimization (`public/assets/models/quantum_knot_opt.glb`):**
  1. Strip duplicate 3 meshes (keep **1 unique mesh** = `48,240 tris` immediately, **4× reduction**!) and drop unused FBX wrapper nodes & animation keyframes (drive smooth phase-offset rotation in R3F `useFrame` instead).
  2. Weld + simplify via `@gltf-transform/cli` (`simplify --ratio 0.35` → target `~14,000–17,000 tris`, check silhouette closely!) + `meshopt` compression (`EXT_meshopt_compression`).
  3. **Actual optimized runtime size (`pnpm assets:optimize`):** **`107.7 KB` raw / `93.6 KB` gzip** (43× reduction from `4,652 KB` raw — well below the `220 KB` target!).
  4. Render 2–4 phase-offset instances sharing **1 GPU geometry buffer**: warm satin Gold, Light Gold, Deep Teal, and subtle Ivory rim — matching the Convergence narrative.
- **Intended Use:** Ch 0–3 atmospheric hero sculpture (desktop & high-capability tablets).
- **Attribution String:** `"Quantum Knot" (https://sketchfab.com/3d-models/quantum-knot-18ca4240a5b141aca4b160285251b365) by CG Lads (https://sketchfab.com/CGlads), licensed under CC BY 4.0. Geometry deduplicated, simplified, and re-materialized for VEYRA.`

---

### Asset B — Torus Knot (Lightweight Sculpture — Mobile / Low-Power Tier)
- **Source URL:** `https://sketchfab.com/3d-models/torus-knot-free-download-0003fd14111e410d9bf834c7790606a7`
- **Creator:** Riejoncer (`https://sketchfab.com/Riejoncer`)
- **License:** **CC-BY-4.0** (`http://creativecommons.org/licenses/by/4.0/`) — verified inside GLB `asset.extras.license`. **Attribution required.**
- **Local Source File:** `assets-source/models/torus_knot_free_download.glb`
- **SHA-256 (prefix):** `c865f0dfd76c5a45`
- **Raw Size:** `891,436 bytes` (~870.5 KiB) | `gzip -9`: `537,413 bytes` (~524.8 KiB)
- **Generator / Format:** glTF 2.0 binary (`Sketchfab-15.37.0`), `extensionsUsed: []`
- **Verified Geometry Inspection:**
  - `nodes: 8`, `meshes: 2`, `materials: 2`, `textures: 4`, `images: 4` (all 1024×1024 PNGs: `1.5 KB`, `105 KB`, `94 KB`, `92 KB`), `animations: 1` (`Sphere|Move`, `3.75 s`)
  - `TorusKnot`: `10,240` verts / **`5,120` triangles** (`POSITION`, `NORMAL`, `TANGENT`, `TEXCOORD_0`), root scale `[100, 100, 100]`, bounds `[-3.50, -3.23, -1.50]` to `[2.55, 3.24, 1.49]`.
  - `Sphere`: `542` verts / **`960` triangles**, scale `[48.76]`.
  - **Total raw:** `10,782` verts / **`6,080` triangles**.
- **Planned Optimization (`public/assets/models/torus_knot_opt.glb`):**
  1. Re-normalize root scale to unit radius.
  2. Strip embedded PNG textures (override with shared VEYRA gold/teal PBR materials + `Metal048B` micro-roughness) and run `meshopt`.
  3. **Actual optimized runtime size (`pnpm assets:optimize`):** **`35.7 KB` raw / `27.3 KB` gzip** (25× reduction from `891 KB` raw — well below the `95 KB` target!).
  4. **Rule:** Used **only** as the mobile / low-power GPU substitute for Quantum Knot (or fallback if Asset A fails visual QA) — **never loaded or rendered simultaneously with Quantum Knot**.
- **Intended Use:** Mobile (`< 768px` or low GPU tier) sculpture in Ch 0–3.
- **Attribution String:** `"Torus Knot (Free download)" (https://sketchfab.com/3d-models/torus-knot-free-download-0003fd14111e410d9bf834c7790606a7) by Riejoncer (https://sketchfab.com/Riejoncer), licensed under CC BY 4.0. Re-materialized and optimized for VEYRA.`

---

### Asset C — Ferndale Studio 09 HDRI (Warm Dark Luxury Lighting)
- **Source URL:** `https://polyhaven.com/a/ferndale_studio_09`
- **Official CDN URL:** `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/ferndale_studio_09_1k.hdr`
- **Creators:** Dimitrios Savva (Photography), Jarod Guest (Processing)
- **License:** **CC0 1.0** (Public Domain, no attribution legally required; credited transparently anyway)
- **Local Source File:** `assets-source/hdri/ferndale_studio_09_1k.hdr`
- **MD5 Checksum:** `496254d61d43c4125816d28c85a247bc` (verified exact match with Poly Haven API)
- **Raw Size:** `1,598,657 bytes` (~1.52 MiB) | `gzip -6`: `1,249,315 bytes` (~1.19 MiB)
- **Characteristics:** Warm high-contrast dark infinity cove, umbrella key light, floor reflector — ideal for gold metallic reflections, dark V emblem, and the **Professional (Deep Teal + Gold) membership card**.
- **Loading Strategy:** Do **NOT** block initial first paint or Ch 0 with this 1.19 MiB file! Render Ch 0 immediately using ultra-lightweight procedural `<Lightformer>` rig inside `<Environment resolution={128} frames={1}>` (`0 KB` network cost), then **lazy-fetch** `ferndale_studio_09_1k.hdr` in the background after hydration / approaching Ch 1–4 and smoothly cross-fade `envMapIntensity`!

---

### Asset D — Studio Small 09 HDRI (Neutral Studio Lighting — Ivory Variant)
- **Source URL:** `https://polyhaven.com/a/studio_small_09`
- **Official CDN URL:** `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr`
- **Creator:** Sergej Majboroda
- **License:** **CC0 1.0** (Public Domain)
- **Local Source File:** `assets-source/hdri/studio_small_09_1k.hdr`
- **MD5 Checksum:** `d5d7eb9d26d341d6aa4d11c1a54fd97c` (verified exact match with Poly Haven API)
- **Raw Size:** `1,615,248 bytes` (~1.54 MiB) | `gzip -6`: `1,180,789 bytes` (~1.13 MiB)
- **Characteristics:** Unclipped neutral small studio with large soft octaboxes on white cyclorama — ideal for **Ivory card substrate**, subtle matte cardstock shading, and controlled product lighting without yellow cast.
- **Loading Strategy:** **Strictly deferred** until user enters Chapter 4 (Membership Card Showcase) or selects the `emerging` (Ivory) card variant.

---

### Asset E — Metal034 PBR Material (Smooth Gold Base)
- **Source URL:** `https://ambientcg.com/view?id=Metal034`
- **Official Download:** `https://ambientcg.com/get?file=Metal034_1K-JPG.zip`
- **Creator:** Lennart Demes / ambientCG
- **License:** **CC0 1.0** (Public Domain)
- **Local Source:** `assets-source/textures/Metal034_1K-JPG/` (extracted from `3,038,830`-byte zip)
- **Visual Review Finding (`Metal034.png`):** Clean polished mirror-yellow gold. Too saturated on its own for VEYRA's understated palette — we will **discard its yellow `Color.jpg`** or tint it via Three.js `color: '#C9A96B'` and selectively use only `Roughness.jpg` (182 KB) and `NormalGL.jpg` (342 KB) downsized/compressed to **512×512 WebP** (~25–55 KB each) on the gold V emblem and card metallic edge trim.

---

### Asset F — Metal048B PBR Material (Brushed Satin Micro-Imperfections — Optional)
- **Source URL:** `https://ambientcg.com/view?id=Metal048B`
- **Official Download:** `https://ambientcg.com/get?file=Metal048B_1K-JPG.zip`
- **Creator:** Lennart Demes / ambientCG
- **License:** **CC0 1.0** (Public Domain)
- **Local Source:** `assets-source/textures/Metal048B_1K-JPG/` (extracted from `3,218,603`-byte zip)
- **Visual Review Finding (`Metal048B.png`):** Outstanding subtle satin champagne-gold finish with organic fingerprints/micro-wear variation! Visually far closer to VEYRA's `#C9A96B` timeless sophistication than `Metal034`.
- **Actual Exported Runtime Maps (`scripts/optimize-textures.py`):**
  - `public/assets/textures/metal048b_rough.webp` (`512×512 L`, **`28.9 KB`**, contrast-normalized `extrema=(60,118)`)
  - `public/assets/textures/metal048b_normal.webp` (`512×512 RGB` lossless WebP, **`67.8 KB`**, preserves micro-bump `extrema=((124,131),(124,131),(252,255))`)
  - `public/assets/textures/metal034_rough.webp` (`512×512 L`, **`44.7 KB`**, `extrema=(52,96)`)

---

## 2. Procedural Precision Meshes (Authored in Code)

| Object | Geometry Method | Triangles (approx.) | Why Procedural |
|---|---|---|---|
| **VEYRA `V` Emblem** | Two beveled `ExtrudeGeometry` straight stroke bars aligned to logo spec (`#C9A96B` / `#C9A961` + `#EBE0A0`) | `~400` | Must match brand vector proportions with crisp machined edges |
| **Converging Paths (×2)** | `TubeGeometry` over smooth `CatmullRomCurve3` + custom GLSL draw/sheen shader | `~2,000` each (`4,000`) | Real-time scroll scrubbing & continuous reveal drawing |
| **Founding Member Card** | Custom `ExtrudeGeometry` rounded ID-1 slab (`3.172 × 2.000 × 0.028`, `r = 0.119`, matching `1012:638`) + front/back UV planes + beveled metallic edge ring | `~1,200` | Pixel-exact brand geometry & zero-artifact UV mapping for dynamic member names/QR |
| **Studio Horizon Plane** | Large curved cyclorama / subtle ink radial floor for gentle contact reflection | `~64` | Minimal draw call, anchors card spatially in Ch 4 |
| **Ambient Motes** | Single `InstancedMesh` / `Points` (`180` desktop / `70` mobile) | `180` pts | Atmospheric depth without particle soup |

---

## 3. Runtime Asset Budget Summary

| Bundle | Asset | Raw Source | Target Optimized Runtime | Load Timing |
|---|---|---|---|---|
| **Initial Critical (`< 1.5 MB`)** | Procedural `<Lightformer>` env | 0 B | **0 KB** | Frame 0 |
| **Initial Critical** | `quantum_knot_opt.glb` (desktop) OR `torus_knot_opt.glb` (mobile) | 4.65 MB / 0.89 MB | **`~180–220 KB`** (desktop) / **`~85–95 KB`** (mobile) | Post-first-paint async (Ch 0–1) |
| **Initial Critical** | `Metal048B` + `Metal034` 512px WebP roughness/normal | 6.2 MB zips | **`~110 KB`** combined | Post-first-paint async |
| **Deferred (Ch 1–4)** | `ferndale_studio_09_1k.hdr` (gzip) | 1.52 MiB | **`~1.19 MiB` gzip** | Idle prefetch / Ch 4 entry |
| **Deferred (Ch 4 Ivory)** | `studio_small_09_1k.hdr` (gzip) | 1.54 MiB | **`~1.13 MiB` gzip** | On Ivory variant switch |

*Note:* If `ferndale_studio_09_1k.hdr` feels heavy during Phase 9 mobile profiling, we will evaluate converting to a **512×256 `.hdr`** (~300 KB gzip) for mobile while keeping 1K for desktop — measured honestly in `PERFORMANCE_REPORT`!

---

## 4. Optimization Toolchain Decision
- **Blender:** Not installed locally (verified).
- **Selected Pipeline:** Pure Node.js CLI **`@gltf-transform/cli`** (handles dedup, prune, weld, simplify via `meshoptimizer`, `EXT_meshopt_compression`) + Python **Pillow** / Node **sharp** for WebP resizing of ambientCG maps (`512×512`). Zero reliance on Blender!
- **Licensing Footer:** Render a subtle, clean `Credits & Attribution` link/modal (in footer & Privacy/Legal drawer) displaying the exact CC-BY-4.0 attributions for CG Lads and Riejoncer plus CC0 credits for Poly Haven and ambientCG.
