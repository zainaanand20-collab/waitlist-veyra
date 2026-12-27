# VEYRA V2 — Current Experience Audit (V1 Baseline)

**Audit Date:** 27 December 2026  
**Workspace:** `C:\Users\taras\Documents\Veyra`  
**Git Status:** **NOT INITIALISED** (`fatal: not a git repository`). Phase 1 must run `git init` and commit the untouched V1 baseline before any V2 edit.  
**Application State:** Built Next.js 15.5.31 production output (`BUILD_ID: Gw0SWw9BX2UslVNlWcyv2`) running locally on `http://127.0.0.1:3107` during baseline capture; V1 Vercel preview exists at `https://veyra-prototype-sigma.vercel.app` (protected by `vercel_authentication` — left untouched).

---

## 1. Documentation & Hygiene Audit (Stale V1 State)

| File | Observation |
|---|---|
| `DECISIONS.md` (root) | Stale header still states *"Pending Owner"* despite owner approval in V1. |
| `PROJECT_STATUS.md` (root) | Bottom section still carries stale Phase 0 blocker lines from early V1 planning. |
| `.git` | Missing — no recoverable commit history or branch checkpoint exists yet. |
| `assets-source/` | Verified official GLBs present (`quantum_knot.glb`, `torus_knot_free_download.glb`, excluded `alien_neuron_network_core.glb` strictly omitted from app). |
| `public/assets/` | 7 optimized runtime files totalling **3,505,479 B** (`3.34 MB` raw across models + HDRIs + textures). |
| Reference files | `VEYRA waitlist and membership card build brief.pdf` verified; `44586.mp4` and `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` **missing locally** (see [03_REFERENCE_ANALYSIS.md](./03_REFERENCE_ANALYSIS.md)). |

---

## 2. Visual & Interactive Audit — Route-by-Route (Inspected Screenshots)

All 24 desktop PNGs (`qa-captures/desktop-*.png`), 10 mobile PNGs (`qa-captures/mobile-*.png`), 2 sample exports (`qa-captures/sample-export-*.png`), 3 **newly captured tablet PNGs** (`qa-captures/v1-baseline/v1-tablet-*.png`), and the **newly recorded desktop scroll video** (`qa-captures/v1-baseline/v1-homepage-scroll.webm`) inform this audit.

### 2.1 Homepage — Awakening & Hero (`desktop-01`, `desktop-02`, `mobile-01`, `mobile-02`, `v1-tablet-768-hero`, `v1-tablet-1024-hero`)
- **Severity HIGH — Awakening Overlap:** Hero headline, subtitle, CTAs, and Pause/Skip stack awkwardly on top of the Awakening beat while the golden paths have barely entered view (`desktop-01-awakening.png`).
- **Severity HIGH — Tablet `768×1024` & `1024×768` Collision/Clipping:**
  - `v1-tablet-768-hero.png`: `"WHERE EXPERIENCE CONTINUES."` overlaps the top edge of the `WAITLIST PROTOTYPE` badge.
  - `v1-tablet-1024-hero.png`: `md:mt-[32vh]` pushes the hero block down so **`PAUSE` and `SKIP` are cut off at the bottom viewport edge**.
- **Severity HIGH — Mobile Hero Overlap:** `mobile-02-hero.png` renders the extruded 3D V emblem + teal torus knot directly behind `"THE CONVERGENCE OF EXPERIENCE"` and `"Your experience isn’t done yet."`, weakening contrast and cluttering focal hierarchy.
- **Severity MEDIUM — Path / Emblem Z-Integration:** `desktop-02-hero.png` shows the two straight-ended `TubeGeometry` ribbons crossing right *in front of* the beveled V emblem legs instead of flowing seamlessly into the vertex. The Quantum Knot behind it looks like faint hairline wireframe scratch marks rather than silky sculpted ribbons.
- **Severity MEDIUM — Rigid Header:** Full-width flat opaque `#0E1A20` bar with sharp rectangular `"CLAIM YOUR FOUNDING CARD"` button (`2px` radius).

### 2.2 Homepage — Convergence & Steps (`desktop-03`, `mobile-03`, `v1-tablet-768-mid`)
- **Severity CRITICAL (Core Founder Feedback):** Rigid `border-t border-[#F4EFE3]/10` horizontal rules + stacked `bg-[#0E1A20]/90` rectangular cards (`STEP 01/02/03`) slice across the golden V paths like opaque shutters (`v1-tablet-768-mid.png` shows broken triangles of gold peeking between horizontal boxes). Directly explains founder feedback: *"more flowy than fixed one"*.
- **Severity MEDIUM:** Left sticky box stays visually heavy and opaque, hiding 3D depth; faint ghost V emblem bleeds under `STEP 03`.

### 2.3 Homepage — People of VEYRA (`desktop-04-audience-pro`, `desktop-04-audience-students`, `mobile-04`)
- **Severity HIGH (Visual Craft):** Sharp `2px`-radius tabs (`PROFESSIONALS | STUDENTS | FOUNDERS | SMALL BUSINESSES`) above a heavy dark rectangle; zero morphing active indicator; abrupt content swap.
- **Severity MEDIUM (3D Lighting):** `AudienceCompass` gold stratum discs turn dark brown/grey on shadow faces; the ivory student octahedron reads peach-tinted instead of clean luminous Ivory `#F4EFE3`.

### 2.4 Homepage — Founding Card Studio (`desktop-05/06/07`, `mobile-05/06/07`)
- **Severity HIGH — Specular Aliasing & Bloom Hotspots:** `mobile-05-card-teal-front.png` shows severe dashed/stippled bright yellow aliasing along the card's top bevel; `desktop-05-card-teal-front.png` and `desktop-06-card-teal-back.png` show jagged glowing rim dots from high metalness bevel + `Bloom` (`threshold: 1.38`).
- **Severity HIGH — Muddy Ivory Card & Harsh Floor Band:** `desktop-07-card-ivory-front.png` renders the Ivory card as dull grey-beige (`Studio Small 09` `environmentIntensity: 0.48` too dim). Meanwhile, `floorMat` in `FoundingCard3D.tsx` draws a sharp horizontal lighter-slate band slicing right across the lower third of the viewport.
- **Severity HIGH — Mobile Scroll Bleed:** `mobile-07-card-ivory-front.png` shows `"Kabir Malhotra"` on the 3D card bleeding dimly behind the `"PROFESSIONAL"` and `"STUDENT · FOUNDER · BUSINESS"` buttons when scrolled.
- **Severity MEDIUM — Badge Overlap & Mid-Transition Border Sync:** `DRAG TO ROTATE · SAMPLE PREVIEW ONLY` overlaps the bottom edge of the 3D card across desktop & mobile. In `desktop-05-card-teal-front.png`, the **right** button (`Ivory & Deep Teal`) shows the active gold border while the 3D card still displays `Dr. Arvind Kulkarni` (Deep Teal), likely due to capture timing mid-transition — V2 must make button active border and card variant transition cleanly and deterministically.

### 2.5 Closing Band & Footer (`desktop-08-footer.png`)
- **Severity MEDIUM:** Hard flat background cut (`bg-[#091116]`) + generic 4-column SaaS footer with horizontal rules. Zero narrative flow or optical continuity.

### 2.6 Onboarding, Reveal, My Card & Verification (`desktop-09..19`)
- **Severity HIGH (Spelling / Grammar — Founder Feedback):** `desktop-09-join-step1.png` displays `"I am joining as a…"` followed by **plural** `"Professionals"`, `"Students"`, `"Founders"`, `"Small Businesses"`.
- **Severity MEDIUM — Rigid Boxes Cutting Paths:** `/join`, `/verify-email`, and `/verify/[token]` place sharp flat `#0E1A20` rectangles right over the converging gold paths, awkwardly cropping the top of the V emblem above the panel border (`desktop-19-verify-invalid.png`).
- **Severity MEDIUM — Reveal Visual Flaws:** `desktop-15-reveal-complete.png` exhibits a distracting circular gold specular hotspot dead-centre on the teal card, the 3D V emblem poking above the top edge, `DRAG TO ROTATE` overlapping the bottom rim, and an unbalanced `4 + 1` button grid (`Verify link` orphaned).
- **Severity MEDIUM — My Card Layout & Haze:** `desktop-16-my-card.png` shows a hazy flat yellow wash across the teal card and rigid stacked rectangles (`Correct my details`, `Privacy & data controls`).
- **Severity LOW — Technical Jargon:** `verify/[token]` displays `"OPAQUE TOKEN"` pill and `"We couldn’t verify this token."` — jargon-heavy for parents/general visitors.

### 2.7 Privacy & Admin (`desktop-20-privacy.png`, `desktop-21-admin.png`)
- `/privacy`: Clean reading comfort on `#FAF7F0`, but contains `"behavioral"` (US spelling) and inline monospace database column name `` `age_group` `` in user prose.
- `/admin`: Solid operational clarity and honest demo labelling; only needs restrained rounded `LG-04` functional polish without WebGL bloat.

### 2.8 Deterministic Card Exports (`sample-export-square.png`, `sample-export-story.png`)
- **Strength:** Razor-sharp typography, clean QR matrix, subtle brushed diagonal lines, zero WebGL artefacts.
- **Defects:** Square export repeats `"Where Experience Continues."` twice (on the card back *and* directly underneath); double space around `·` (`render-card.ts:612`); `en-US` date formatting (`render-card.ts:22`).

---

## 3. Measured V1 Performance Baseline (Localhost, Headless Chromium SwiftShader)

Source: `qa-captures/v1-baseline/v1-baseline-metrics.json` (captured 27 Dec 2026 on `http://127.0.0.1:3107`, `1440×900`, `consoleErrors: []`).

| Metric | Measured V1 Value | Context / Interpretation |
|---|---|---|
| `domContentLoaded` | `560 ms` | Fast initial HTML parse |
| `loadEvent` | `870 ms` | Localhost static response |
| `FCP` / `LCP` | `3,764 ms` | **Main-thread stall from immediate R3F/WebGL mount + shader compile under SwiftShader!** Exceeds `<2.5s` V2 target. |
| `CLS` | `0.0008` | Excellent stability (`<= 0.1` target) |
| `avgFrameMs` / `p95FrameMs` | `646.14 ms` / `1,483.3 ms` | **Software-rendered SwiftShader CPU only — NOT a real GPU or mobile device benchmark.** Confirms V2 must reduce shader/composer overhead on constrained hardware. |
| `jsTransferBytes` (localhost) | `697,458 B` (~681 KB) | Total JS chunks loaded on `/` (`next/dynamic` Canvas + R3F + Drei + Postprocessing + GSAP) |
| `assetTransferBytes` (initial `/`) | `1,794,673 B` (~1.71 MB) | `ferndale_studio_09_1k.hdr` alone is **`1,598,957 B` (89%)**; `quantum_knot_opt.glb` `96 KB`, `metal048b_normal.webp` `70 KB`, `metal048b_rough.webp` `30 KB` |
| `scrollHeight` | `5,054 px` | At `1440×900` (~5.6 viewports) |
| `consoleErrors` | `0` | Clean runtime baseline |

---

## 4. Reusable V1 Assets & Architecture (Keep, Don't Rebuild)

- **Keep intact:** `src/lib/domain/{types,schemas,privacy}.ts`, `src/lib/repo/{interface,demo-repo,seed-data,supabase-repo}.ts`, `src/lib/email/{adapter,templates}.ts`, `src/lib/security/tokens.ts`, `src/lib/card/qr.ts`, `supabase/migrations/0001_veyra_init.sql`, all unit tests (`domain.test.ts`), and `public/assets/` optimized GLBs/HDRIs/WebP maps.
- **Refine (targeted edits):** `src/design/tokens.ts`, `src/design/brand-logo.tsx`, `src/lib/card/render-card.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/privacy/page.tsx`, `src/scene/*` (upgrade shaders, 5-tier GPU detection, eliminate `floorMat` band, add Silk/Pour/Ripple/Lens/Flashlight).
- **Redesign presentation:** `HomeExperience.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `JoinWizard.tsx`, `VerifyClient.tsx`, `RevealClient.tsx`, `MyCardClient.tsx`, `VerifyPublicClient.tsx`, `AdminClient.tsx` (restrained `LG-04`), `primitives.tsx` (add `GlassSurface`, `GlassButton`, `MagneticButton`).
