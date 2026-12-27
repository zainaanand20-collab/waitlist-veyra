# VEYRA V3 — 3D & Optical Asset Manifest

**Date:** 27 December 2026  
**Rule:** Reuse verified local CC0 / CC BY 4.0 assets; zero paid assets; zero external runtime model embeds; zero invented download URLs.

---

## 1. Local Assets Inventory (`public/assets/`)

| Asset | Source / Creator | Licence | Local File | Size | V3 Role & Decision |
|---|---|---|---|---:|---|
| **Ferndale Studio 09 HDRI (1K)** | Poly Haven (`ferndale_studio_09`, D. Savva & J. Guest) | CC0 | `public/assets/hdri/ferndale_studio_09_1k.hdr` | `1,598,657 B` | **Preserve** — Ultra/High hardware GPU metallic gold & Teal card reflections (lazy-loaded after first paint!). |
| **Ferndale Studio 09 HDRI (512)** | Derived from Poly Haven CC0 1K | CC0 | `public/assets/hdri/ferndale_studio_09_512.hdr` | `383,943 B` | **Primary adaptive HDRI (−76%)** — Medium/Low/mobile/software default; parity visually verified in V2. |
| **Studio Small 09 HDRI (1K)** | Poly Haven (`studio_small_09`, S. Majboroda) | CC0 | `public/assets/hdri/studio_small_09_1k.hdr` | `1,615,248 B` | **Preserve** — Ultra/High hardware GPU Ivory card studio lighting (deferred strictly until Ivory variant selected). |
| **Studio Small 09 HDRI (512)** | Derived from Poly Haven CC0 1K | CC0 | `public/assets/hdri/studio_small_09_512.hdr` | `382,713 B` | **Primary Ivory adaptive HDRI (−76.3%)** — crisp `#F4EFE3` cardstock illumination. |
| **Metal048B Normal Map (512 WebP lossless)** | ambientCG (`Metal048B`) | CC0 | `public/assets/textures/metal048b_normal.webp` | `69,392 B` | **Retain** — ultra-subtle micro-brushed satin bevel normal on V emblem & card rim (`normalScale: 0.06`). |
| **Metal048B Roughness Map (512 WebP)** | ambientCG (`Metal048B`) | CC0 | `public/assets/textures/metal048b_rough.webp` | `29,558 B` | **Retain** — micro roughness breakup on champagne-gold metallic surfaces. |
| **Metal034 Roughness Map (512 WebP)** | ambientCG (`Metal034`) | CC0 | `public/assets/textures/metal034_rough.webp` | `45,744 B` | **Optional brushed finish** for Pro card face / Hero ribbon longitudinal grain. |
| **Quantum Knot (Meshopt GLB)** | Sketchfab (`CG Lads`, `18ca4240a5b141aca4b160285251b365`) | CC BY 4.0 | `public/assets/models/quantum_knot_opt.glb` | `110,296 B` | **RETIRED from Hero pileup** *(pending owner confirmation in `V3_IMPLEMENTATION_PLAN.md` §3)* — keep on disk + attribution credit; optionally repurpose single clean instance strictly for Ch 3 *Founders* braided sculpture or omit visually to keep V3 razor-pure! |
| **Torus Knot (Meshopt GLB)** | Sketchfab (`Riejoncer`, `0003fd14111e410d9bf834c7790606a7`) | CC BY 4.0 | `public/assets/models/torus_knot_opt.glb` | `36,584 B` | **RETIRED from Hero pileup** — keep in `public/assets/models/` as archived fallback asset; V3's bespoke tapered spline ribbons (`HeroSculptureV3`) cost `< 8 KB` JS and look vastly more unified! |

---

## 2. New Lightweight V3 Assets (Zero External Licensing Risk)

| Asset to Create (Phase 1–2) | Method | Est. Size | Purpose |
|---|---|---:|---|
| **`public/assets/glass/squircle_normal_128.png`** | Offline Python/Node Snell's-law (`IOR = 1.48`) bake script (`scripts/bake_glass_normal.py`) | **`~4 KB`** | **Single shared normal-map sprite** replacing V2's slow per-component CPU PNG generator (`0 ms` main-thread cost!). |
| **Procedural Tapered Ribbon Geometry** | Parametric Catmull-Rom swept beveled cross-section in `src/scene/geometry/taperedRibbon.ts` | `0 KB` download (`~2,400` tris/ribbon) | Precision-welded hero ribbons & Ch 2 center-gutter currents (far cleaner than uniform thin tubes!). |
| **Procedural Perspective Blades** | Beveled `ExtrudeGeometry` & `LatheGeometry` in `src/scene/objects/PerspectiveHorizonV3.tsx` | `0 KB` download (`~4,800` tris total) | Replaces V2's raw toy cylinders/octahedron/boxes with machined architectural blades. |

*(No external Sketchfab downloads needed for V3 — our bespoke tapered architectural geometry directly matches VEYRA's exact logo stroke bevels and eliminates mismatched third-party topology. Full CC BY 4.0 & CC0 attribution remains intact inside the Credits modal and README.)*
