# VEYRA V3 — 3D Scene Architecture & Unified Sculpture Plan

**Core Principle:** *Fewer objects, vastly greater craftsmanship.* Replace V2's pileup (emblem + triple knot + billboard lens + 4 crossing tubes) with **one unified architectural sculpture language** seated cleanly inside strict spatial lanes.

---

## 1. Strict Spatial Layer Separation (Zero Overlap Guarantee)

| Layer | Z Range (World) | Contents | Rules |
|---|---|---|---|
| **L0 — Abyssal Silk Stage** | `z = -7.5` | `SilkBackdropV3` (cool ink-blue → sapphire-teal satin waves, olive-free shader) | Full-bleed calm depth. Subtle `uTextClearMask` dampens specular peaks behind reading corridors! |
| **L1 — Supporting Depth Motes** | `z = -4.5 .. -2.5` | `<= 60` subtle slow golden/ivory dust flecks (desktop Ultra/High only; off on Low/Fallback) | Never crowds headlines; gives quiet optical volume. |
| **L2 — Midground Chapter Sculptures** | `z = -1.6 .. +0.2` | **Strictly ONE active focal actor per chapter:** Ch 0–1 `HeroSculptureV3` · Ch 2 `FlowingBridgeV3` · Ch 3 `PerspectiveHorizonV3` · Ch 4 `PourMask` (CSS/SVG/WebGL synced ivory sweep) · Ch 5/8 `FoundingCard3D` · Ch 6 `ClosingArcsV3` | **Deterministic chapter culling:** inactive chapter actors hit `visible = false` within `<= 0.18s` wall-clock time (never frame-delta trapped behind Closing/Footer!). |
| **L3 — Flanking Optical Glass Accents** | `z = +0.25 .. +0.45` | Two sculpted clear `LG-06` prism arcs curving **outside** the Hero V emblem legs + single analytical `PondRipple` pulse plane on Ch 8 Reveal | **Never centered over V leg strokes or card faces!** |
| **L4 — Protected HTML Content & Glass UI** | DOM `z-10 .. z-40` | Typography, reading pockets, CTAs, floating scroll-morphing nav, selectors, forms | Guaranteed calm scrim behind text on narrow viewports; 100% crisp un-distorted glyphs. |

---

## 2. Unified Hero Sculpture (`HeroSculptureV3.tsx`)

Replaces **three disconnected V2 files** (`OpticalLens.tsx` + `KnotSculpture.tsx` + `ConvergingPaths.tsx` hero section) with **one authored centerpiece**:

1. **Two Parametric Tapered Liquid-Gold Ribbons** (custom `BufferGeometry` swept along Catmull-Rom splines with **rectangular beveled cross-section** tapering from broad silky wing `w = 0.24` at entry → razor precision `w = 0.095` exactly matching the top bevel width of the V emblem legs!).
   - Left ribbon (`Wisdom / Experience`): Primary brushed Champagne Gold `#C9A96B` (metalness `0.90`, roughness `0.24`, anisotropic longitudinal highlight shader).
   - Right ribbon (`Ambition / Opportunity`): Luminous Pale Gold `#EBE0A0` (metalness `0.86`, roughness `0.22`).
   - **Physical weld:** Spline tangent aligns cleanly with the extruded V emblem's straight outer edges so ribbons **pour directly into the emblem**, forming **one unmistakable continuous silhouette**!
2. **Precision-Extruded VEYRA V Emblem** (`VeyraEmblem3D`): Retains exact straight-stroke PDF proportions (`DEC-001/003`), crisp satin bevels (`bevelSegments: 8`), subtle `Metal048B` micro-roughness/normal maps (`0.06` intensity), soft cool sapphire rim bounce + warm top studio key — **zero obscuring lens in front!**
3. **Flanking Curved Optical Glass Prism Arcs (`LG-06`)**: Two slim swept curved glass crescents hovering gracefully symmetrically *outside* and slightly *behind/beside* the V convergence (`radius ≈ 1.65`, clear gap around the V!) catching soft teal-ice and pale-gold rim reflections. They magnify the silk background subtly around the sculpture without ever touching a single pixel of the emblem's front face!
4. **Fate of `quantum_knot_opt.glb` & `torus_knot_opt.glb`:**
   - **Removed from hero pileup** (eliminating V2's ghostly triple-knot clutter!).
   - Optional subtle role: keep optimized GLBs in `public/assets/models/` with full CC BY 4.0 credit **or** mount a single ultra-subtle refracted internal torus core at `0.18` opacity strictly behind Ch 2's gutter (or retire visually if cleaner — **recommendation: retire from Hero completely**, optionally showcase as background sculptural relief inside Ch 3's *Founders* orbit, subject to owner approval!). See `V3_ASSET_MANIFEST.md`.

---

## 3. Chapter 3 Replacement — `PerspectiveHorizonV3.tsx` (Replaces Primitive `AudienceCompass`!)

Eliminates V2's toy-like stacked cylinders, octahedron, torus, and box arches!  
Replaces them with **one cohesive architectural instrument**: a horizontal curved champagne-gold precision rail (`TorusGeometry` partial arc, `0.014` hairline thickness) supporting **four sculpted, matching-material focal blades/forms** built with beveled `ExtrudeGeometry` & `LatheGeometry` (same brushed gold + satin teal + frosted ivory glass family as the Hero sculpture!):

- **Professionals (`Deep Teal & Gold`):** 3 sweeping concentric cantilevered brushed-gold **folio arcs** (layered wisdom & mastery — machined curved slabs with chamfered edges).
- **Students (`Ivory & Teal`):** Tapered upward-sweeping frosted-ivory **aperture blade** cradled inside a slim teal halo arc (ascending potential).
- **Founders (`Gold & Sapphire Teal`):** Two smoothly braided **Mobius-inspired beveled ribbons** converging around a warm champagne core (building through inflection points).
- **Small Businesses (`Teal & Champagne Gold`):** Grounded symmetrical **architectural colonnade span** (3 slender machined swept ribs spanning a beveled deep-teal plinth — durable independent enterprise).

Selecting a tab **rotates the entire Horizon arc smoothly (`spring`), re-positions the camera subtly onto the focal sculpture's golden-section center, and smoothly dims inactive blades to `0.28` silhouette depth** — zero abrupt popping!

---

## 4. Guaranteed Safe-Zone Reading Corridors

- Every chapter computes a **horizontal composition lane** from the camera's frustum:
  - **Desktop Hero (`>=1024px`):** Copy occupies `x_ndc ∈ [-0.88, -0.06]`; `HeroSculptureV3` occupies `x_ndc ∈ [+0.06, +0.86]`. Zero overlap!
  - **Desktop Ch 2 (Convergence):** Copy occupies left `42%`, `Meaning of VEYRA` occupies right `36%`; **sculpted ribbons flow cleanly through the center gutter (`x_ndc ≈ -0.08..+0.08`) and outer bottom arc**, fading smoothly under any edge overlap!
  - **Desktop Ch 3 (Perspectives):** Selector + copy occupy left `44%`; `PerspectiveHorizonV3` owns right `50%`!
  - **Desktop Ch 5 (Card Studio):** Controls left `38%`; rigid physical `FoundingCard3D` owns right `56%`!
  - **Closing (`Ch 6`):** `FoundingCard3D` & `PerspectiveHorizonV3` **guaranteed `visible = false`**; serene twin symmetrical lower-edge arcs cradle the centered invitation.

---

## 5. Deterministic Wall-Clock Culling (Fixes V2 Card Bleed!)

In V2, `opacity` used `dt` clamped to `0.05s`, so a slow frame rate left the card lingering for seconds over the Footer!  
V3 introduces `wallClockFade(target, current, rate, wallDtMs)` tracked via `performance.now()` **plus** hard chapter-bound visibility gates:
- `FoundingCard3D`: `if (chapter !== "showcase" && chapter !== "reveal" && chapter !== "complete" && chapter !== "myCard") snapOpacityToZero()` whenever `scrollY` crosses past `studioExitY`!
- `HeroSculptureV3`: culled cleanly outside `awakening | hero | convergence | closing`.
- `PerspectiveHorizonV3`: culled cleanly outside `audience`.

Zero ghost objects can **ever** survive across chapters — even on a 1 FPS software renderer!
