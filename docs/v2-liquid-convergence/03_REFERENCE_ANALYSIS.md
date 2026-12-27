# VEYRA V2 — Reference Analysis & Effects Evaluation

**Project:** `VEYRA V2 — Liquid Convergence`  
**Honesty Mandate:** Only files actually located and tools actually called are cited as inspected. Unlocated external references are explicitly flagged.

---

## 1. Status of Founder-Cited Source Artefacts

| Reference Artefact | Expected Location | Local Inspection Status | Notes / Action Needed |
|---|---|---|---|
| `VEYRA waitlist and membership card build brief.pdf` (6 pp., 49,258 B) | `C:\Users\taras\Downloads\` & conversation upload | **Verified & Read (All 6 pages)** | Primary product, brand, copy (p.5), privacy (p.4), email templates (p.6), and card (`1012 × 638`, `VYR-000001`) source of truth. |
| `44586.mp4` | Downloads / Desktop / Documents / Videos / `.user_uploaded` | **UNATTACHED / NOT FOUND** | User noted intention to provide it at approval time, yet no file was attached or placed in Downloads/Desktop/Documents/Videos. **Zero contents fabricated.** Implementation proceeded cleanly using explicit V2 master prompt §§16–24 plus unlocked `21st.dev` code (`40333`, `649`). |
| `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` | Downloads / Desktop / Documents / `.user_uploaded` | **UNATTACHED / NOT FOUND** | Same check confirmed absent. All 12 named effects mapped strictly from V2 master prompt §§16–24. |

---

## 2. Live Design Discovery Research (Executed During V2 Planning)

Both `21st` and `uidiscovery` MCP servers were queried directly for real implementation patterns (not static mockups). No proprietary code or complete sites will be copied; only underlying optical/interaction engineering patterns are adapted.

### 2.1 `21st.dev` Component & Shader Queries

| Query | Picked Reference | URL (21st Page) | Pattern Evaluated | VEYRA V2 Decision |
|---|---|---|---|---|
| `liquid glass optical refraction shader` (`component`) | **Liquid Glass** (id `40333`, imported from `ui.aceternity.com`) | https://21st.dev/@manuarora700/components/liquid-glass | **Unlocked & inspected:** Snell's-law squircle-dome SDF `<feDisplacementMap>` PNG blob generator + pixel-sized `<feImage>` + R/G/B chromatic split | **Implemented (adapted)** in `src/components/glass/GlassSurface.tsx` (compact `256px` max-side PNG map, isolated sibling backdrop layer so text NEVER blurs, `data-refract="true"` verified live on Chromium desktop, clean Fresnel/blur fallback on Safari/Firefox/mobile!). |
| `liquid glass optical refraction shader` (`component`) | **Liquid Glass Logo Reveal** (id `43085`, `@shepovalovdenis`) | https://21st.dev/@shepovalovdenis/components/liquid-glass-logo-reveal | Droplet spreads into a convex liquid-glass tile bending the logo along its rim | **Conceptual inspiration only** for Ch 0/Ch 7 convergence edge refraction around the VEYRA V (strictly keeping our approved straight-stroke V geometry). |
| `liquid glass optical refraction shader` (`component`) | **Liquid Glass Lens** (id `54386`, `@cycloto`) | https://21st.dev/@cycloto/components/liquid-glass-cursor | Pointer-following magnifying optical lens in React | **Adapt technique** for WebGL/SDF cursor-responsive lens (never replacing native cursor, never blocking clicks). |
| `liquid glass optical refraction shader` (`component`) | **Fractal Glass** (id `26089`, `@hyperiux`) | https://21st.dev/@hyperiux/components/fractal-glass | WebGL per-strip refraction shader | **Reject strip-banding** (too stylized/glitchy for timeless VEYRA); retain WebGL refraction-pass pipeline pattern. |
| `silk wave` (`shader`) | **Violet Flowing Silk Shader** (`@ashik-siddike`) | https://21st.dev/community/shaders/violet-flowing-silk-shader-db740792-ca5e-4fd5-96fa-4795c3b89863 | Domain-warped FBM liquid silk wave shading | **Adapt math only** (domain-warped FBM normal shading), strictly **recoloured** to Ink `#0E1A20`, Deep Teal `#1F4A5A`, Champagne Gold `#C9A96B`, Ivory `#F4EFE3` — zero violet/purple. |
| `silk wave` (`shader`) | **Waves background 2** (`@lucaszanini096`) | https://21st.dev/community/shaders/waves-background-2-f9500abb-89e2-4003-8271-04e6635030e0 | Continuous calm vertex/UV wave motion | **Adapt cadence** for low-frequency Silk Page ambient drift. |
| `magnetic button` (`component`) | **Magnetic** (id `649`, Motion Primitives `@ibelick`) | https://21st.dev/@ibelick/components/magnetic | **Unlocked & inspected:** `useMotionValue` + `useSpring` proximity pull keeping outer hit box steady | **Implemented (adapted)** in `src/components/glass/MagneticButton.tsx` (`maxPull: 7px`, `stiffness: 260, damping: 30, mass: 0.85`, disabled on coarse touch & reduced motion). |
| `magnetic button` (`component`) | **Magnetic Button** (id `26725`, `@mohammadshehadeh`) | https://21st.dev/@mohammadshehadeh/components/magnetic-button | Hover attraction + calm spring return without overshoot | **Adapt spring feel** (`stiffness: 240, damping: 28, mass: 0.85`). |

*(Note: `21st` returned zero shaders for `"fluid silk displacement wave webgl shader"` and `"water ripple"`; analytical ripple shaders will be authored directly in GLSL — see [10_SHADER_AND_RENDERING_ARCHITECTURE.md](./10_SHADER_AND_RENDERING_ARCHITECTURE.md).)*

### 2.2 `uidiscovery` Motion & Dark Editorial Queries

| Query | Reference | URL | Observation / Takeaway |
|---|---|---|---|
| `liquid glass scroll fluid animation` (`motion`) | **RIVR DeFi — Hero** | https://uidiscovery.com/motionsites/rivr-defi-landing | Avoid Web3/DeFi aesthetic; study continuous hero flow depth only. |
| `liquid glass scroll fluid animation` (`motion`) | **Humanoid Flow — Hero** | https://uidiscovery.com/motionsites/humanoid-flow | Video motion cue for fluid organic transitions; avoid sci-fi robotics visual tone. |
| `liquid glass scroll fluid animation` (`motion`) | **Kirigami: Paper-Cut Landscape** | https://uidiscovery.com/motionsites/kirigami | Layered parallax plane depth separation between foreground, midground, and background. |
| `luxury editorial dark` (`sites`) | **Vision (Avatr)** | https://uidiscovery.com/sites/vision | Confirms restrained negative space and calm luxury pacing. We **explicitly reject** its mandatory `"100% / Enter the Experience"` loading gate — VEYRA keeps immediate headline + CTA access from Frame 0. |

---

## 3. Evaluation Matrix — All 12 Effects From V2 Master Prompt

Evaluation criteria: Brand Compatibility (older-user trust + timeless elegance), Narrative Purpose, Interaction Value, GPU/Mobile Cost, Accessibility, and Visual Consistency.

| # | Effect | Tier | VEYRA Narrative Purpose | Planned Location | Implementation Technique | Mobile / Reduced-Motion Behaviour |
|---|---|---|---|---|---|---|
| 1 | **Liquid Glass** | **PRIMARY** | Signature optical clarity — transparent bridge between generations | Hero lens, adaptive nav pill, Ch 3/Ch 5 controls, `/join` & `/verify-email` curved shells, restrained `/admin` controls | 5 presets (`LG-01..LG-05`); WebGL transmission / FBO refraction + SDF normal shading + calibrated SVG displacement fallback + layered CSS edge sheen | Mobile lowers refraction sampling (`Medium`/`Low`); Reduced Motion removes deformation & keeps calm optical framing |
| 2 | **Silk Page** | **PRIMARY** | Soft human warmth & organic continuity — *"experience flows forward"* | Persistent hero/editorial backdrop ribbon plane, chapter bridge transitions | Subdivided WebGL plane with domain-warped FBM + damped Gaussian pointer wave + analytical vertex normals (`silkShader.ts`) | Gentle autonomous slow drift + scroll response on mobile; static draped gradient surface under reduced motion |
| 3 | **Pour Scroll** | **PRIMARY** | Continuous gold & teal narrative flow linking Ch 0 → Ch 7 (no ice cubes) | Vertical spine linking Awakening, Convergence (3 steps), Audience, Card Studio, and Closing | GSAP ScrollTrigger `progress` driving GLSL metaball/SDF liquid fill & wave crest shaders (`pourShader.ts`) + curved SVG/mask section boundaries; 100% reversible | Simplified 2D wave-mask fill on `Low`/fallback; instant progress fill without sloshing under reduced motion |
| 4 | **Pond Ripple** | **PRIMARY** | Living tactile feedback — *"one conversation sends ripples forward"* | Hero optical lens/silk surface, click/tap pulse on selected Glass surfaces, Ch 7 convergence pulse | Ring-buffer of up to 4 analytical damped sine wave sources (`pos, t0, amp`) in fragment shader (`rippleShader.ts`) — zero heavy Navier-Stokes FBO | Touch-triggered single subtle ripple on mobile; disabled under reduced motion |
| 5 | **Sunset Scroll** (Adaptation) | **SUPPORTING** | Seamless environmental progression (`Ink → Deep Teal → Champagne Gold → Ivory → Deep Teal`) | Global `SceneDirector` background, fog, directional lights, ambient halo, and adaptive text/nav contrast tokens | Continuous spline interpolation of palette uniforms across `sceneStore.pageScroll` (no hard section background cuts!) | Full palette interpolation works cheaply even on `Low` tier (uniform colour lerp) |
| 6 | **Flashlight Mode** | **SUPPORTING** | Reveals subtle metallic craftsmanship & brushed bevel detail | VEYRA emblem hover, Founding Card Studio (`Ch 5`), My Card metallic sheen exploration | Smooth pointer-tracked grazing `PointLight` + radial subtle specular highlight reveal — **never** hiding essential copy in darkness | Gentle orbiting key sweep or touch-drag illumination on mobile; fixed flattering key light under reduced motion |
| 7 | **Book Flip** (Rigid Card Physics) | **SUPPORTING** | Tactile physical membership card inspection (front ↔ QR back) | `FoundingCard3D` (Ch 5, Reveal, My Card) | Rigid-body spring rotation (`stiffness: 210, damping: 26`), bevel thickness catch-light, perspective shift, shadow expansion at 90°, interruptible & reversible (zero paper bending!) | Same rigid flip via tap button / drag; concise cross-fade or quick snap under reduced motion |
| 8 | **Magnetic Buttons** | **SUPPORTING** | Refined tactile pull toward primary action | Primary gold `"Claim your founding card"` CTAs ONLY (header, hero, closing) | `MagneticButton` wrapper (`4–10 px` max visual pull, fixed hit box, soft spring return, internal radial sheen) | Disabled on coarse pointers / touch & reduced motion |
| 9 | **Photo Trail** | **OPTIONAL (Deferred)** | Intergenerational portrait story trail | Not included by default — **blocked** because no licensed authentic VEYRA member photography exists (stock portraits must never imply real members) | Deferred until founders supply real consented member photos | N/A |
| 10 | **Glass Shatter** | **EXCLUDED** | Destructive / aggressive — contradicts trust, continuity, and older-user warmth | Nowhere | Excluded per V2 §16 | N/A |
| 11 | **Follow Text (animated eyes)** | **EXCLUDED** | Novelty / gimmicky — undermines timeless luxury authority | Nowhere | Excluded per V2 §16 | N/A |
| 12 | **Scramble Text** | **EXCLUDED** | Crypto / hacker / AI-dashboard aesthetic — harms legibility for senior professionals | Nowhere | Excluded per V2 §16 | N/A |

---

## 4. Per-Viewport Restraint Rule

Following the brief's principle of **1–2 dominant effects per viewport**:
- **Ch 0–1 (Awakening / Hero):** `Silk Page` + `Liquid Glass Lens (LG-01)` (with `MagneticButton` subtle on primary CTA).
- **Ch 2 (Experience Continues):** `Pour Scroll` + `Sunset Scroll` lighting shift (Silk recedes calmly behind editorial copy).
- **Ch 3 (Different Journeys):** `Liquid Glass (LG-02)` morphing audience selector + `Sunset Scroll` role tinting.
- **Ch 4 (Journey to Membership):** `Pour Scroll` connecting 3 flowing milestones (no boxed grid).
- **Ch 5 (Founding Card Studio):** `Book Flip` (rigid card) + `Flashlight Mode` metallic grazing light + `LG-02` controls.
- **Ch 6 (Claim Your Founding Card):** `Pour Scroll` convergence into primary `MagneticButton` CTA.
- **Ch 7 (Reveal):** Converging Liquid Gold (`LG-05`) → single `Pond Ripple` → rigid `Book Flip` arrival + single sheen pass.
- **Utility routes (`/privacy`, `/admin`):** Restrained `LG-04` adaptive chrome only — zero competing optical/3D distractions.
