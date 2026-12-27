# VEYRA V3 — 10-Phase Implementation Plan & Approval Decisions

**Status:** **PENDING OWNER APPROVAL** — Zero `src/`, `public/`, or config changes executed yet.  
**Estimated Execution Sequence:** Phases 1–10 sequentially with Git checkpoint commits & visual QA inspection after major visual milestones.

---

## 1. Execution Roadmap (Phases 1–10)

| Phase | Title | Concrete Deliverables & Files | Gate Check |
|---|---|---|---|
| **1** | **Foundations & Static Optics Bake** | Create `scripts/bake_glass_normal.py` → generate `public/assets/glass/squircle_normal_128.png` (`~4 KB`). Add `src/scene/framing.ts` (analytically computed desktop/tablet/mobilePortrait/mobileLandscape frustum table). Add V3 anti-mud colour tokens (`#071015`, `#133443`, `#3E839B`, `#7A6032` ivory-gold AA). Add `wallClockFade` helper to `scene-store.ts`. | `tsc` clean + normal map inspected |
| **2** | **True Optical Liquid Glass Engine & Morphing Nav** | Refactor `src/components/glass/GlassSurface.tsx` to **0 ms CPU shared sprite + single-pass `<feDisplacementMap>`** (eliminating `toBlob` + 3-pass R/G/B!). Build 6 presets (`LG-01..LG-06`) in `globals.css`. Upgrade `SiteHeader.tsx` to **transparent-at-top → scroll-morphing `52px` floating capsule** + `IntersectionObserver` gliding active pill + `scroll-mt-[96px]` anchor safety. Upgrade `useMotion` dual-indicator gliding tabs. | Controlled perf check confirms Long Tasks `< 350 ms`! |
| **3** | **Signature Hero Sculpture (`HeroSculptureV3`)** | Build `src/scene/geometry/taperedRibbon.ts` (parametric varying-width beveled ribbon geometry). Create `src/scene/objects/HeroSculptureV3.tsx` welding **two tapered champagne-gold ribbons** seamlessly into the precision V emblem, flanked symmetrically by **clear curved `LG-06` optical prism arcs** (`liquidGlassArcShader.ts`). Remove centered billboard `OpticalLens` & triple `KnotSculpture` pileup from Hero. Author olive-free `SilkBackdropV3`. | Inspect `1440×900`, `1920×1080`, `390×844` hero PNGs + opening video! |
| **4** | **Continuous Cinematic Journey (`Ch 2, 4, 6`)** | Route Ch 2 ribbons strictly through **center column gutter** + `uTextClearMask` reading protection. Replace grey-brown RGB Ch 4 dissolve with **curved *Pour Scroll* liquid wipe mask** into crisp `#F4EFE3` Ivory Paper (SVG/gold meniscus river linking Steps `01 → 02 → 03`). Implement Ch 6 **hard-culled Closing Convergence** (zero ghost card!). | Scroll, reverse, fast-scroll, anchor-jump screenshots inspected! |
| **5** | **Audience Experience (`PerspectiveHorizonV3`)** | Replace primitive `AudienceCompass` with machined beveled `ExtrudeGeometry`/`LatheGeometry` architectural blades on a precision curved horizon rail (Professionals folio arcs, Students ivory aperture blade, Founders braided ribbons, Small Businesses vaulted colonnade). Add camera focal glide + smooth dimming + dual-indicator Ch 3 pill selector. | Inspect all 4 tab PNGs + switching clip |
| **6** | **Founding Card Studio & Reveal (`Ch 5, 8`)** | Refine brushed Teal & Gold + luminous satin Ivory cardstock lighting (large softbox reflections, grazing Flashlight highlight, beveled edge thickness, feathered contact shadow, **wall-clock deterministic cull**). Polish Reveal sequence (ribbons → single Pond Ripple → edge-on rigid flip → broad softbox sheen → balanced 5-button `LG-02` dock). | Inspect Teal/Ivory front/back, mobile sizing, Reveal & Closing zero-bleed! |
| **7** | **Secondary Pages Cohesion** | Apply calm `LG-04` optical vessels & zero-jank input surfaces consistently to `/join`, `/verify-email`, `/my-card`, `/verify/[token]`, `/privacy` (ivory reading sheet), `/admin` (restrained zero-WebGL console), Demo Inbox, Asset Credits, `error.tsx`, `not-found.tsx`. | Route screenshots + visual consistency check |
| **8** | **Dedicated Mobile & Accessibility Hardening** | Hook all actors into `src/scene/framing.ts` for `320`, `360`, `390`, `414`, `768`, `1024`, `1280`, `1440`, `1920`, `2560`, & `844×390` landscape. Verify keyboard-only tab order, focus rings across dark & ivory, reduced motion, reduced transparency, WebGL-disabled `FallbackStage`. | 11-breakpoint overflow = `0px` + visual audit of every viewport! |
| **9** | **Optimization & Controlled Benchmark** | Lazy-boot WebGL after initial paint with exact SVG match-frame; lazy `512×256` HDRIs (optional `1K` upgrade only on verified hardware `ultra`!). Run controlled `diag_v3_perf.js` directly comparing V2 vs V3 (`FCP`, `LCP`, `CLS`, `Long Tasks`, `JS/Asset bytes`). | FCP/LCP `<= 1,800 ms` on SwiftShader; zero memory leaks on unmount! |
| **10** | **Full Visual QA, E2E Regression & Review ZIP** | Run `typecheck`, `eslint` (`0/0`), `vitest` (`14/14`), `next build`, secret scan (`0`), `audit_copy.py` (`0` prose), isolated Playwright E2E (genuine routes separate from intentional 404 test!), record all required V3 motion clips, inspect EVERY capture & fix any defect, build **`C:\Users\taras\Downloads\VEYRA_V3_LIQUID_EXPERIENCE_REVIEW.zip`**, keep localhost live (**NO public deploy**). | Honest evidence-backed final scorecard + owner review! |

---

## 2. Explicit Scope Guardrails

- **No** public/production Vercel deployment during V3 without explicit post-review owner approval.
- **No** live Supabase/Resend credentials, **no** real user data, **no** paid assets or unlicensed models.
- **Preserves** all V1/V2 functional flows, British English copy (`C-01..C-26`), `1012×638`/`1080×1080`/`1080×1920` exports, under-18 rules, and `13 May 2027` draft notice.

---

## 3. Open Decisions Requested With Approval

1. **External Reference Files:** `44586.mp4` and `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` were not found anywhere on disk or uploads. Should I proceed with the V3 blueprint above, or would you like to upload/point to those two files first so I can fold them into `V3_REFERENCE_ANALYSIS.md`?
2. **Knot GLB Assets (`quantum_knot_opt.glb` / `torus_knot_opt.glb`):** Approve **retiring them from the Hero sculpture** (keeping them archived with CC BY 4.0 credits in `public/assets/models/`) in favour of our cleaner bespoke welded tapered-gold ribbons + flanking glass arcs?
3. **Header Morph Pattern:** Approve **transparent open top bar at `scrollY=0` → morphing into crisp `52px` floating `LG-01` glass capsule on scroll** (fixing V2's top crowding & overlap)?
4. **Hardware Testing Availability:** Once V3 is built, I will provide a live localhost / LAN URL for testing on your **Dell i7-1355U (Intel Iris Xe)** and **Samsung Galaxy S22** against the checklist in `V3_PERFORMANCE_BUDGET.md`.
