# VEYRA V2 — 14-Phase Implementation & Verification Roadmap

**Gate Rule:** **NO phase starts until the owner explicitly approves this planning package.** Once approved, execute Phases 1 → 14 sequentially without routine pauses, updating `18_PROJECT_STATUS.md` and `19_RECOVERY_STATE.md` after every completed phase and maintaining recoverable Git commits.

---

## Phase Sequence

### Phase 1 — Baseline Preservation & Content Correction
- **Files:** `git init` + `.gitignore` check + commit untouched V1 baseline (`chore(v1): snapshot baseline before V2`); apply ALL 26 verified British-English / grammar / copy fixes (`C-01..C-26`) across `src/design/tokens.ts`, `src/app/layout.tsx`, `src/app/privacy/page.tsx`, `src/components/onboarding/{JoinWizard,VerifyClient,RevealClient}.tsx`, `src/components/card/{CardExportModal,MyCardClient}.tsx`, `src/components/verify/VerifyPublicClient.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/home/HomeExperience.tsx`, `src/lib/card/render-card.ts`, `src/lib/repo/demo-repo.ts`, `src/lib/domain/privacy.ts`, `src/app/globals.css`.
- **Verify:** Re-run `audit_copy.py` (0 actionable prose errors), `pnpm test` (update any unit assertion expecting old phrasing), `pnpm typecheck`, `git commit`.

### Phase 2 — Design Tokens, Typography & Visual Foundations
- **Files:** `src/design/tokens.ts` (semantic optical/glass/surface tokens + lifted `#D2CCBE`), `src/app/globals.css` (fluid clamp ramp, smooth rounded radii, reduced-transparency & reduced-motion guards, ivory/dark surface tokens), `src/lib/motion/tokens.ts` (durations, easings, springs, lambdas).
- **Verify:** `pnpm typecheck` + `pnpm lint`.

### Phase 3 — Reusable Liquid Glass Material & Interaction System
- **Files:** `src/components/glass/{LiquidSvgDefs,GlassSurface,GlassButton,MagneticButton,GlassModal}.tsx`, update `src/components/ui/primitives.tsx` to wrap cleanly with `LG-02`/`LG-03`/`LG-04` optical states (resting, pointer proximity `--mx/--my`, hover, press, focus, selected, loading, disabled, error) + feature-detected SVG `<feDisplacementMap>` edge filter.
- **Verify:** Unit checks + quick isolated visual test of states on Chromium.

### Phase 4 — Persistent WebGL & Scene Architecture Refinement
- **Files:** `src/scene/gpu-tier.ts` (5 tiers `ultra|high|medium|low|fallback` + hysteresis EMA downgrade + software-renderer detection), `src/scene/scene-store.ts` (add `pageScroll`, `scrollVelocity`, `sunsetMix`, `surfaceTone`, `ripples[4]`, `flashlightX/Y`, `pourProgress`, `skipReveal`), `src/components/layout/CanvasLoader.tsx` (deferred `requestIdleCallback` mount fixing `3.76s` LCP stall!), `src/scene/VeyraCanvas.tsx` (tab visibility pause, clamped Bloom `1.28 / 0.14`, tier-gated composer), `src/scene/SceneDirector.tsx` (`Sunset Scroll` light/colour spline, HDRI lazy load + brighter Studio Small `0.78`).
- **Verify:** Build + console-error check + SwiftShader fallback tier check.

### Phase 5 — Organic Hero, Silk Deformation, Pond Ripple & Optical Lens
- **Files:** `src/scene/shaders/{silkShader,rippleShader,liquidGoldShader,liquidGlassShader}.ts`, `src/scene/objects/{SilkBackdrop,OpticalLens,ConvergingPaths,VeyraEmblem3D,KnotSculpture}.tsx`.
- Fix V1 defects: tapered streams welding seamlessly *into* V emblem legs; silky satin Quantum Knot (no wireframe scratches); convex `LG-01` lens with `0.5×–0.75×` FBO refraction RT (on `Ultra`/`High`) and analytical fallback (`Medium`); pointer + click Pond Ripples.
- **Verify:** Visually inspect Ch 0 Awakening & Ch 1 Hero on desktop (`1440×900`), tablet (`768`, `1024`), and mobile (`390`) — zero collisions or cut-off buttons!

### Phase 6 — Pour Scroll & Continuous Homepage Choreography
- **Files:** `src/scene/shaders/pourShader.ts`, `src/components/home/HomeExperience.tsx`, `src/components/layout/SiteHeader.tsx` (adaptive floating `rounded-full` Liquid Glass capsule switching `dark ↔ ivory`), `src/components/layout/SiteFooter.tsx` (curved basin settle).
- Eliminate ALL rigid `border-t` box walls & flat opaque dividers; build Ch 2 open editorial contrast + V-E-Y-R-A thread, Ch 4 Ivory clearing with diagonal staggered 3-step `Pour Scroll` river, Ch 6 convergence CTA.
- **Verify:** Record fast scroll & reverse scroll early; confirm smooth `data-surface="ivory"` nav morph.

### Phase 7 — Audience Discovery & Narrative Transitions
- **Files:** `src/components/home/HomeExperience.tsx` (Ch 3 morphing `layoutId` `LG-02` selector pill, direction-aware `AnimatePresence` copy transitions), `src/scene/objects/AudienceCompass.tsx` (lifted lighting fixing brown disc shadows + clean crisp Ivory `#F4EFE3` student octahedron + subtle role-tinted `Sunset Scroll`).
- **Verify:** Click all 4 audiences rapidly; confirm zero jumps and synced `/join?role=` links.

### Phase 8 — Membership Card Studio & Rigid Product Presentation
- **Files:** `src/scene/objects/FoundingCard3D.tsx`, `src/scene/shaders/cardSheenShader.ts`, `src/components/home/HomeExperience.tsx` (Ch 5 Studio).
- Fix ALL V1 Card Studio bugs: remove hard `floorMat` horizontal seam (feathered radial contact shadow instead), lift Ivory card lighting via Studio Small `0.78`, eliminate stippled top-edge bloom aliasing (`bevelSegments: 6`, `roughness: 0.36`, calm bloom), add `Flashlight Mode` grazing light + rigid `Book Flip` spring inertia + clean non-overlapping caption beneath shadow + mobile scroll-exit opacity fade + exact synced active variant border!
- **Verify:** Inspect Teal front/back, Ivory front/back on desktop + mobile + rapid variant/flip clicks.

### Phase 9 — Registration, OTP & Cinematic Reveal
- **Files:** `src/components/onboarding/{JoinWizard,VerifyClient,RevealClient}.tsx`.
- Curved `LG-02` rounded shells framed inside converging gold ribbons; upgraded converging-V liquid progress line; singular role cards; smooth `AnimatePresence` step glides (inputs static during typing); OTP glass wells; `3.8s` skippable Reveal with single **Pond Ripple**, softbox diagonal sheen (zero centre dot!), balanced single-row floating glass action dock.
- **Verify:** Full onboarding desktop + mobile, under-18 skip flow, duplicate email, invalid/expired OTP, skip-reveal button, PNG export pixel dimensions (`1012×638`, `1080×1080`, `1080×1920`).

### Phase 10 — Supporting Routes & Admin Visual Consistency
- **Files:** `src/components/card/{MyCardClient,CardExportModal}.tsx`, `src/components/verify/VerifyPublicClient.tsx`, `src/app/privacy/page.tsx`, `src/components/admin/AdminClient.tsx`, `src/app/{error,not-found}.tsx`.
- Apply cohesive rounded `LG-02` / `LG-03` / restrained `LG-04` polish; keep `/admin` and `/privacy` WebGL-free; verify all states (valid adult, valid under-18 first name only, revoked, invalid, deleted, offline, empty).

### Phase 11 — Responsive Design, Accessibility & Adaptive Rendering
- Sweep **all 10 breakpoints**: `320`, `360`, `390`, `430`, `768`, `1024`, `1280`, `1440`, `1920`, `2560` + landscape `844×390`.
- Verify keyboard tab order, Escape modal return focus, contrast over glass, `prefers-reduced-motion`, `prefers-reduced-transparency`, and no-WebGL `FallbackStage`.

### Phase 12 — Performance Optimization & Regression Suite
- Test deferred `ferndale_studio_09_1k.hdr` loading / size parity; measure real V2 localhost Web Vitals vs V1 baseline (`14_PERFORMANCE_BUDGET.md`).
- Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, secret scan `.next/static`, and expanded Playwright E2E regression suite (desktop/mobile onboarding, rapid/reverse scroll, interrupted flips/tabs, back/forward, asset-fail fallback, console errors, resource cleanup).

### Phase 13 — Visual QA, Motion QA & 20 Required Video Recordings
- Capture before/after PNG gallery + **ALL 20 required motion recordings**:
  1. `01-v1-homepage-before.webm` *(already captured as `qa-captures/v1-baseline/v1-homepage-scroll.webm`!)*
  2. `02-v2-opening-awakening.webm`
  3. `03-v2-homepage-full-scroll.webm`
  4. `04-v2-reverse-scroll.webm`
  5. `05-v2-fast-scroll.webm`
  6. `06-v2-liquid-glass-lens.webm`
  7. `07-v2-silk-deformation.webm`
  8. `08-v2-pour-scroll.webm`
  9. `09-v2-pond-ripple.webm`
  10. `10-v2-nav-expand-contract.webm`
  11. `11-v2-audience-transitions.webm`
  12. `12-v2-card-flip-rotation.webm`
  13. `13-v2-card-variant-switch.webm`
  14. `14-v2-registration-wizard.webm`
  15. `15-v2-otp-verification.webm`
  16. `16-v2-cinematic-reveal.webm`
  17. `17-v2-my-card-interaction.webm`
  18. `18-v2-mobile-experience.webm`
  19. `19-v2-reduced-motion.webm`
  20. `20-v2-low-fallback-tier.webm`
- Inspect screenshots & recordings critically; iterate & fix any visual/motion defect before finalizing.

### Phase 14 — Founder Review Package & Local Startup
- Assemble `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` containing folders:
  - `01_BEFORE_SCREENSHOTS/`
  - `02_AFTER_DESKTOP/`
  - `03_AFTER_MOBILE/`
  - `04_MOTION_RECORDINGS/`
  - `05_LIQUID_GLASS_EFFECTS/`
  - `06_MEMBERSHIP_CARD_EXPORTS/`
  - `07_CONTENT_CORRECTIONS/`
  - `08_DESIGN_DOCUMENTATION/`
  - `09_TEST_RESULTS/`
  - `10_PERFORMANCE_EVIDENCE/`
  - `11_FOUNDER_FEEDBACK_TRACEABILITY/`
  - `12_KNOWN_LIMITATIONS/`
- Include honest evidence-backed quality scorecard (target `>= 9.7/10`, never `10/10`, never inflated).
- Start built V2 locally and report exact working URL. **Do NOT deploy publicly.**
