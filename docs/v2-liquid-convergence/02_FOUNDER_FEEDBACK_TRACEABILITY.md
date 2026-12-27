# VEYRA V2 — Founder Feedback Traceability Matrix

**Project:** `VEYRA V2 — Liquid Convergence`  
**Status:** Planning Gate (pending owner approval — zero application code modified)  
**Primary Founder Feedback (verbatim):**  
> *"Fix the spellings n use liquid glass style. I want it more flowy than fixed one n add more flow animations"*

Follow-up artefacts cited by founder:
- `44586.mp4` (**status: missing locally — see [03_REFERENCE_ANALYSIS.md](./03_REFERENCE_ANALYSIS.md)**)
- `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` (**status: missing locally — see [03_REFERENCE_ANALYSIS.md](./03_REFERENCE_ANALYSIS.md)**)

---

## 1. Workstream Mapping

| # | Founder Request | Concrete V2 Workstream | Primary Technical Approach | Target Routes & Modules | Proof Required After Build |
|---|---|---|---|---|---|
| **F-01** | *"Fix the spellings"* | Full British-English, grammar, punctuation, capitalisation, and copy consistency audit | Audit every user-facing string across `src/`, metadata, emails, validation messages, canvas card exports, privacy notice, and admin UI. Preserve exact locked brand copy. | All routes; see [12_CONTENT_CORRECTION_REPORT.md](./12_CONTENT_CORRECTION_REPORT.md) | Automated copy lint test + diff report + card PNG export inspection |
| **F-02** | *"use liquid glass style"* | Authentic Liquid Glass optical material identity (LG-01 to LG-05) | Real WebGL transmission / screen-space refraction + SDF lens shader (`LG-01`) + calibrated SVG displacement fallback (`LG-02`/`LG-03`) + adaptive lightweight HTML chrome (`LG-04`) + metallic liquid gold (`LG-05`). Never plain `backdrop-blur` renamed as Liquid Glass. | `src/components/glass/*`, `src/scene/shaders/liquidGlassShader.ts`, `SiteHeader`, `JoinWizard`, `VerifyClient`, `HomeExperience`, `RevealClient`, `MyCardClient`, restrained `AdminClient` | Optical lens, refraction edge, hover/press state videos + before/after screenshots + fallback screenshots |
| **F-03** | *"more flowy than fixed one"* | Continuous organic spatial layout replacing rigid V1 boxes | Eliminate hard `border-t`, `bg-[#0E1A20]/90` sharp `2px`-radius stacks, opaque flat header bar, abrupt `bg-[#091116]` closing cut, and flat horizontal card floor plane. Use overlapping layers, curved SVG/WebGL dividers, Sunset Scroll lighting progression (`Ink → Deep Teal → Champagne Gold → Ivory → Deep Teal`), and continuous camera travel through one persistent world. | `HomeExperience.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `SceneDirector.tsx`, `FoundingCard3D.tsx`, `JoinWizard.tsx` | Complete V1 vs V2 desktop & mobile scroll videos + reverse-scroll video + side-by-side comparison PNGs |
| **F-04** | *"add more flow animations"* | Connected, interruptible, reversible motion choreography | Unified `motionTokens.ts` (fluidity 95%, liquid 95%, optical 95%, depth 85%, responsiveness 90%, env 80%, speed 60%, elasticity 25%, intensity 65%). Primary effects: **Liquid Glass**, **Silk Page**, **Pour Scroll** (no ice cubes), **Pond Ripple**. Supporting: **Sunset Scroll adaptation**, **Flashlight Mode**, **Book Flip** (rigid card physics), **Magnetic Buttons**. | `src/lib/motion/*`, `src/scene/shaders/{silkShader,pourShader,rippleShader}.ts`, `src/scene/objects/*`, all chapter & onboarding transitions | All 20 required motion recordings (see [15_IMPLEMENTATION_ROADMAP.md](./15_IMPLEMENTATION_ROADMAP.md)) |

---

## 2. Specific V1 Defects Addressed by Founder Feedback

| V1 Defect Observed (Screenshot / Code) | Linked Request | V2 Resolution |
|---|---|---|
| `"I am joining as a…"` followed by plural `"Professionals"`, `"Students"`, `"Founders"`, `"Small Businesses"` (`desktop-09-join-step1.png`) | F-01 | Singular role labels under `"I am joining as a…"` (or re-word legend — singular recommended: `Professional`, `Student`, `Founder`, `Small Business`). |
| `"behavioral"` in `JoinWizard.tsx:471`, `privacy/page.tsx:64`, `demo-repo.ts:608` | F-01 | British English: `"behavioural"`. |
| `"artifacts"` in `CardExportModal.tsx:104`, `"re-materialized"` in `SiteFooter.tsx:244,258`, `"Licenses"` in `SiteFooter.tsx:237` | F-01 | British English: `"artefacts"`, `"re-materialised"`, `"Licences"`. |
| `toLocaleDateString("en-US", ...)` in `render-card.ts:22`; double space in square export footer line (`render-card.ts:612`) | F-01 | Switch locale to `"en-GB"` (or `"en-IN"`), collapse double spaces, remove duplicate tagline display on square export. |
| Rigid `border-t` + flat `bg-[#0E1A20]/90` dark rectangles stacked over 3D scene (`desktop-03-convergence.png`, `mobile-03-convergence.png`) | F-02, F-03 | Open editorial typography over continuous flowing Silk/Pour canvas + LG-02/LG-03 floating curved optical planes only where contrast requires framing. |
| Flat opaque `#0E1A20` header bar + sharp `2px`-radius nav buttons | F-02 | Floating curved adaptive LG-04 / LG-02 Liquid Glass navigation pill bar with morphing active indicator and context-aware background opacity across dark/ivory beats. |
| Awakening overlap: hero copy + Pause/Skip appear on top of empty Awakening beat before V paths enter (`desktop-01-awakening.png`, `mobile-01-awakening.png`) | F-03, F-04 | Separate spatial focal plane for Awakening V formation (clean immediate-access hero copy & CTA pinned cleanly without obscuring central liquid convergence, and golden paths entering visibly by `0.3s`). |
| Golden tubes cross straight *in front of* the beveled V emblem legs (`desktop-02-hero.png`), knot looks like thin wireframe scratch marks | F-03, F-04 | Sculpted liquid-gold splines feed smoothly *into* the emblem vertex in Z-depth; re-calibrated Quantum Knot shader/roughness gives silky volumetric teal/gold ribbons behind the V without hairline noise. |
| Flat matte dark teal card + harsh yellow specular bloom dot + mobile stippled top-edge aliasing + muddy beige ivory card + horizontal floor seam (`desktop-05/06/07`, `desktop-15`, `mobile-05`) | F-02, F-04 | Eliminate opaque floor band (`floorMat` → soft radial contact shadow only), tune `ACESFilmicToneMapping` + Studio Small exposure so Ivory reads crisp `#F4EFE3`, clamp bevel specular to eliminate bloom stair-stepping, add Flashlight Mode light grazing and rigid Book Flip dynamics. |
| Rigid dark rectangle on `/join`, `/verify-email`, `/verify/[token]` clipping the V emblem awkwardly behind top edge | F-02, F-03 | Curved translucent LG-02 containers positioned harmoniously inside converging golden liquid pathways with converging-V progress fluid line. |
| Mobile Card Studio `mobile-07-card-ivory-front.png`: 3D card bleeds dimly behind text buttons when scrolled | F-03 | Smooth chapter-exit opacity fade + viewport-aware camera shift + clean surface backing under interactive controls. |
| Unbalanced `4 + 1` orphan button row on `/reveal` (`desktop-15-reveal-complete.png`) | F-03 | Balanced Liquid Glass action dock with single primary CTA + cleanly spaced secondary controls. |

---

## 3. Preserved Locked Brand & Product Requirements

All founder refinements from V1 remain strictly binding:
1. Brand palette: Ink `#0E1A20`, Deep Teal `#1F4A5A`, Champagne Gold `#C9A96B` (`DEC-001`), Light Gold `#EBE0A0`, Ivory `#F4EFE3`.
2. Typography: `Jost` wordmark only (`EYRA`), `Cormorant` editorial, `Manrope` UI, `Inter` forms/functional (`DEC-002`).
3. Opening V: two distinct golden paths (`#C9A96B` + `#EBE0A0`) with deep teal and ivory in the surrounding 3D environment (`DEC-003`).
4. Preserved copy: `VEYRA`, `Where Experience Continues.`, `Founding member card`, `Claim your founding card`, `Join the waitlist`, `Your experience isn’t done yet.`, `You’re on the list. Welcome to VEYRA.`, `Get my card`.
5. Physical membership card remains an opaque physical-feeling object — **never** transparent glass.
6. Zero live Supabase/Resend credentials, zero real visitor data collection, zero public V2 deployment.
7. Legal notice draft status and India `13 May 2027` verifiable parental-consent milestone preserved verbatim in meaning.
