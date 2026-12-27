# VEYRA V2 — Asset Manifest & Attribution Record

All runtime 3D assets are stored **locally** inside `public/assets/` (zero external CDN embeds). **Zero new paid or unverified assets are added in V2.** V2 upgrades material shaders, lighting calibration, and procedural optical/silk geometry around the verified V1 asset set.

---

## 1. Runtime Assets (`public/assets/`) — Verified Existing Files

| Asset ID | Local Path | Creator & Official Source | Licence | Format & Raw Size | Approx. Gzip / Transfer | Geometry / Specs | V2 Role & Changes |
|---|---|---|---|---|---|---|---|
| **A-01** | `public/assets/models/quantum_knot_opt.glb` | **CG Lads** — [Sketchfab: Quantum Knot](https://sketchfab.com/3d-models/quantum-knot-18ca4240a5b141aca4b160285251b365) | CC BY 4.0 (attribution in Footer Credits modal) | GLB + Meshopt, `110,296 B` | `~93.6 KB` (`96,166 B` local transfer) | 1 deduplicated ribbon buffer (original 4 byte-identical meshes verified), instanced 3× with `0.233s` phase shift | Supporting sculpture **Ch 1 ONLY** (`ultra`/`high` tiers). **V2 fix:** swap harsh thin wireframe appearance for satin translucent teal + soft gold Fresnel shader so it enhances the V emblem cleanly. |
| **A-02** | `public/assets/models/torus_knot_opt.glb` | **Riejoncer** — [Sketchfab: Torus Knot](https://sketchfab.com/3d-models/torus-knot-free-download-0003fd14111e410d9bf834c7790606a7) | CC BY 4.0 (attribution in Footer Credits modal) | GLB + Meshopt, `36,584 B` | `~27.3 KB` | `6,080` tris | Supporting sculpture **Ch 1 ONLY** (`medium`/`low` tiers). Never rendered simultaneously with A-01. |
| **A-03** | `public/assets/hdri/ferndale_studio_09_1k.hdr` | **Dimitrios Savva & Jarod Guest** — [Poly Haven: Ferndale Studio 09](https://polyhaven.com/a/ferndale_studio_09) | CC0 1.0 | 1K Radiance HDR, `1,598,657 B` (MD5 `496254d61d43c4125816d28c85a247bc`) | `1,598,957 B` local transfer (**89% of V1 initial asset bytes!**) | `1024×512` equirectangular | Luxury dark/teal gold reflections. **V2 optimisation:** evaluate deferred fetch triggered strictly after Hero paint (or pre-converted `512×256` half-float `.hdr`/`.exr` / compressed env map if quality parity holds — tested in Phase 12!). |
| **A-04** | `public/assets/hdri/studio_small_09_1k.hdr` | **Sergej Majboroda** — [Poly Haven: Studio Small 09](https://polyhaven.com/a/studio_small_09) | CC0 1.0 | 1K Radiance HDR, `1,615,248 B` (MD5 `d5d7eb9d26d341d6aa4d11c1a54fd97c`) | Deferred until Ivory card shown | `1024×512` equirectangular | **Ivory membership card** studio lighting. **V2 fix:** raise `environmentIntensity` from `0.48` → `0.78` and balance matte cardstock base so Ivory reads crisp `#F4EFE3` instead of dull beige-grey. |
| **A-05** | `public/assets/textures/metal048b_rough.webp` | **ambientCG** — [Metal048B](https://ambientcg.com/view?id=Metal048B) | CC0 1.0 | WebP, `29,558 B` | `29,858 B` | `512×512` autocontrasted `[60..118]` | Subtle micro-roughness on VEYRA V bevel, card bezel, gold strata compass. |
| **A-06** | `public/assets/textures/metal048b_normal.webp` | **ambientCG** — [Metal048B](https://ambientcg.com/view?id=Metal048B) | CC0 1.0 | Lossless WebP, `69,392 B` | `69,692 B` | `512×512` lossless tangent normal | Preserved lossless (lossy flattened normal variance to 0 in V1!). Used for `Flashlight Mode` grazing sheen detail. |
| **A-07** | `public/assets/textures/metal034_rough.webp` | **ambientCG** — [Metal034](https://ambientcg.com/view?id=Metal034) | CC0 1.0 | WebP, `45,744 B` | Deferred / optional | `512×512` brushed gold roughness | Brushed champagne gold bevel variation on `FoundingCard3D` edge. |

**Total `public/assets/` on disk:** `3,505,479 B` (`3.34 MB` raw — **never** all loaded simultaneously: `A-02`, `A-04`, and `A-07` are deferred/tier-gated).

---

## 2. Procedural Precision Geometry (Zero External Assets Needed)

Justified per brief §26 (exact brand shapes, optical surfaces, liquid splines):
1. **Precision VEYRA V Emblem (`VeyraEmblem3D.tsx`):** Two straight extruded beveled strokes (`#C9A96B` left, `#EBE0A0` right) matching PDF p.5.
2. **Physical Membership Card (`FoundingCard3D.tsx`):** Exact `1012 × 638` ratio (`3.172 × 2.000` world units, `38/1012` corner radius) with smoothed edge bevel (`bevelSegments: 6` Ultra/High).
3. **Liquid Gold / Pour Scroll Splines (`ConvergingPaths.tsx`):** `CatmullRomCurve3` ribbons with tapered ends feeding seamlessly into the V vertex.
4. **Silk Page Plane (`SilkBackdrop.tsx`):** Subdivided plane (`64×48` → `18×12`) displaced by GLSL vertex shader.
5. **Hero Optical Glass Lens (`OpticalLens.tsx`):** Rounded-box SDF refraction plane (`LG-01`).
6. **Orbital Compass (`AudienceCompass.tsx`):** Machined gold strata discs, ivory octahedron prism, interlocked founder rings, triple-arch bridge.

---

## 3. Excluded & Deferred Items

- **`Downloads\alien_neuron_network_core.glb`:** Strictly excluded (unrelated neural brain motif; violates V1/V2 originality mandate).
- **4K HDRIs / EXRs in Downloads:** Kept offline; too large for web runtime.
- **Stock human portraits (*Photo Trail*):** Explicitly excluded until real consented member photos exist.
- **Paid / non-commercial assets:** Zero purchased, zero requested.
