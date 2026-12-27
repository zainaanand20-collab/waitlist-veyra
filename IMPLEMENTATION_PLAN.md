# VEYRA — Phased Implementation Plan

> **Status:** Planning Gate — **do not begin Phase 1 until owner approval.**  
> Each phase ends with a rendered/executed verification gate before moving forward.

---

## Phase 1: Project Foundation, Toolchain & 3D Asset Optimization
- Initialize Next.js `15.5.31` App Router + React `19.2.9` + TypeScript strict + Tailwind CSS `4.3.5` using `pnpm`.
- Install pinned compatible deps (`three@0.183.2`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, `@react-three/postprocessing@3.2.2`, `postprocessing@6.39.6`, `gsap@3.15.1`, `motion@15.0.3`, `zod@4.6.7`, `qrcode@1.5.4`, `lucide-react@1.96.0`, dev: `@types/three`, `@types/qrcode`, `vitest@5.1.2`, `@playwright/test@1.66.1`, `@gltf-transform/cli@4.5.1`).
- Write `.gitignore` (excluding `assets-source/` from builds/deploys if desired, keeping source manifest clear, excluding `.next`, `node_modules`, `.env*`).
- Write `scripts/optimize-assets.mjs` (deduplicate `quantum_knot.glb` 4 identical meshes → 1 mesh, weld, simplify, Meshopt compress → `public/assets/models/quantum_knot_opt.glb`; normalize & strip textures + Meshopt compress `torus_knot_free_download.glb` → `public/assets/models/torus_knot_opt.glb`).
- Write `scripts/optimize-textures.py` (convert `Metal048B` roughness/normal & `Metal034` roughness to 512×512 WebP in `public/assets/textures/`).
- Copy 1K `.hdr` files (`ferndale_studio_09_1k.hdr`, `studio_small_09_1k.hdr`) to `public/assets/hdri/`.
- Author `supabase/migrations/0001_veyra_init.sql` (schema + `age_group` + `otp_challenges` + RLS + `verify_card_by_token` RPC + `VYR-000001` sequence).
- **Gate:** Inspect exact output file sizes/tri counts (target: `quantum_knot_opt.glb <= 220 KB`, `torus_knot_opt.glb <= 95 KB`), update `3D_ASSET_MANIFEST.md` with actual optimized metrics, `tsc --noEmit` clean.

## Phase 2: Brand Design System, Typography & Application Shell
- Create `src/design/tokens.ts` (single canonical source for colors incl. `#C9A96B` / `#C9A961` alias, typography, spacing, card specs, exact PDF copy, email templates).
- Configure `src/app/layout.tsx` (`next/font/google`: `Cormorant`, `Manrope`, `Inter`, `Jost`) + `src/app/globals.css` (`@theme`, reduced motion, focus ring).
- Build `BrandLogo` (exact beveled-stroke SVG `V` + thin wide-tracked Jost `EYRA`), `SiteHeader` (frame-1 visible `Claim your founding card`), `SiteFooter` (attribution link, Privacy, Verify, My Card, Admin Demo links), `CreditsModal` (CC-BY-4.0 CG Lads + Riejoncer + CC0 Poly Haven + ambientCG), `OfflineBanner`, `DemoBanner`, `DemoControlsDrawer` (tucked discreetly in footer for founder presentation).
- Build core UI primitives (`Button`, `Field`, `Chip`, `StatusBadge`, `Dialog`, `EmptyState`, `LoadingState`).
- Build `src/lib/domain/` (`types.ts`, `schemas.ts` Zod v4, `privacy.ts`), `src/lib/security/tokens.ts`, `src/lib/email/` (`adapter.ts`, `templates.ts`), and `src/lib/repo/` (`demo-repo.ts`, `seed-data.ts`, `supabase-repo.ts` stub).
- **Gate:** Vitest unit tests pass for Zod schemas (adult pro, under-18 blocking phone/LinkedIn, duplicate email, LinkedIn URL safety), opaque QR token CSPRNG, `VYR-000001` formatting, CSV formula sanitizer, and public verify serializer.

## Phase 3: Persistent WebGL Scene Architecture & Materials
- Create `src/scene/scene-store.ts`, `src/scene/gpu-tier.ts`, `src/scene/materials.ts` (with `Metal048B` satin roughness/normal maps & strict VEYRA palette).
- Create `src/scene/shaders/pathShader.ts` (GLSL travelling sheen, Fresnel ivory edge, `uDrawProgress`) and `src/scene/shaders/cardSheenShader.ts`.
- Create `src/scene/FallbackStage.tsx` (crisp static SVG converging-V composition for non-WebGL / context-loss / reduced-motion).
- Create `src/scene/VeyraCanvas.tsx` + `src/scene/SceneDirector.tsx` (procedural `<Lightformer>` immediate rig → lazy `ferndale_studio_09_1k.hdr` cross-fade → lazy `studio_small_09_1k.hdr` on Ivory card switch).
- **Gate:** Dev server renders canvas cleanly, zero console/WebGL errors, context-loss fallback verified manually via Playwright canvas loss simulation.

## Phase 4: Chapter 0 (Awakening), Chapter 1 (Hero) & Convergence Emblem
- Build `ConvergingPaths.tsx`, `VeyraEmblem3D.tsx`, `KnotSculpture.tsx` (instanced `quantum_knot_opt.glb` desktop / `torus_knot_opt.glb` mobile — mutually exclusive), `AmbientMotes.tsx`.
- Build `AwakeningOverlay` (Play / Pause / Skip controls, E·Y·R·A staggered rise, `Where Experience Continues.`, frame-1 clickable CTA) and `HeroSection` (`Your experience isn't done yet.`).
- **Gate:** Capture desktop `1440×900` + mobile `390×844` screenshots at `t=0`, mid-convergence, and settled hero; verify CTA clickable on frame 0 and Skip jumps cleanly.

## Phase 5: Chapter 2 (Scroll Storytelling) & Chapter 3 (People of VEYRA)
- Build `ConvergenceStory.tsx` (GSAP ScrollTrigger scrubbed path separation → 3 PDF steps → reconnection; non-trapping compact flow on mobile).
- Build `AudienceSelector.tsx` (Professionals, Students, Founders, Small Businesses — keyboard `tablist`, smooth 3D camera/light/strand transition, direct `?role=` link to `/join`).
- **Gate:** Capture screenshots of Ch 2 beats and all 4 Ch 3 audience states; verify arrow-key navigation and zero text/geometry overlap.

## Phase 6: Chapter 4 Card Studio (3D + Deterministic PNG Exporter)
- Build `src/lib/card/qr.ts` + `src/lib/card/render-card.ts` (shared `1012×638` canvas renderer + deterministic `1080×1080` square & `1080×1920` story PNG exporters — Front, Back, and Dual Story poster).
- Build `src/scene/objects/FoundingCard3D.tsx` (rounded ID-1 beveled mesh, front/back high-DPI canvas textures, spring hover tilt, drag orbit, flip animation, controlled zoom bounds).
- Build Ch 4 Showcase UI (clear **`SAMPLE`** label, variant switcher Deep Teal↔Ivory, Flip button, Zoom `-/+`, Reset view).
- **Gate:** Unit test decodes exported QR back to `/verify/[token]` and asserts exact `1080×1080` / `1080×1920` PNG headers + long-name stress test (36 chars); screenshot both variants × front/back!

## Phase 7: Chapters 5–8 (Join, OTP Verify, Reveal, Completion)
- Build `/join` (`VProgressLine`, 5 clean single-question-group steps, role/age conditionals, separate unchecked Privacy & Marketing consents, draft persistence, duplicate-email & offline recovery).
- Build `/verify-email` (6-digit paste/arrow/backspace `OtpInput`, 10-min expiry timer, resend cooldown, max-attempts lockout, expired/wrong states, `DemoInboxDrawer` showing exact PDF email copy).
- Build `/reveal` (10-beat Chapter 7 cinematic reveal: recede → V draws → camera push → card pivots in → **single** metallic gold sheen sweep → floating interactive state + Chapter 8 actions).
- **Gate:** Record Playwright WebM of full join → OTP → reveal sequence; inspect frames + confirm zero confetti, crisp single sheen, and working download/share.

## Phase 8: My Card, Public Verify, Privacy Notice, Admin & System States
- Build `/my-card` (mock magic-link sign-in flow, interactive 3D/2D card, export modal, share with copy fallback, edit profile, marketing unsubscribe, Delete My Data modal + Deleted email preview + confirmation state).
- Build `/verify/[token]` (Valid, Revoked, Invalid states, waitlist-not-credential disclaimer, under-18 first-name-only enforcement, zero leaked PII).
- Build `/privacy` (plain-language readable notice, `DRAFT — PENDING FOUNDER & LEGAL REVIEW` badge, India 13 May 2027 note, quick links to correct/unsubscribe/delete).
- Build `/admin` (synthetic demo dashboard, Overview without inflated metrics, search, role/status filters, detail drawer, consents, Revoke/Reinstate card, CSV export, Activity Log, Reset Demo Data, simulated 2FA preview).
- Verify all required error/edge pages (`error.tsx`, `not-found.tsx`, offline, empty admin search, duplicate email, invalid/expired OTP, revoked/invalid QR).
- **Gate:** Full E2E suite executes every flow including admin revoke → live `/verify/[token]` flip to Revoked, and under-18 student signup → verify first-name-only check.

## Phase 9: Responsive Hardening, Accessibility & Performance Tuning
- Sweep `360`, `390`, `430`, `768`, `1024`, `1366`, `1440`, `1920` px viewports — fix any overflow, clipping, touch-target (<44px), or collision issues.
- Audit keyboard tab order, focus indicators, ARIA landmarks, `prefers-reduced-motion: reduce`, contrast ratios.
- Measure actual production bundle sizes (gzipped critical JS/CSS + 3D assets), mobile load timings, and runtime frame pacing. Tune HDRI/DPR/lazy-loading if any budget slips (document any trade-offs honestly).

## Phase 10: Visual QA, Full Test Run & Founder Delivery Pack
- Run clean `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm exec playwright test`.
- Capture complete screenshot gallery (all chapters, audiences, card variants front/back, all registration steps, OTP, reveal, My Card, Verify Valid/Revoked/Invalid, Privacy, Admin, error states, mobile/tablet/desktop).
- Visually inspect **every** screenshot via `read_file` and fix all real defects before final sign-off.
- Produce honest **Testing Report**, **Performance Report**, **Requirements Traceability Matrix**, **Feature Inventory**, **Known Limitations**, **Production Integration Roadmap**, and **Founder Presentation Walkthrough** (2–4 min live demo script).

---

## Review Focus (Top 5 Unhappy Paths Pinned Early)
1. **Long / Unicode member names (35+ chars, hyphenated/Indian names)** on `1012×638` card & `1080×1080` / `1080×1920` exports → auto-fit font scale + clean wrapping, zero clipping.
2. **Under-18 user toggles `18+` → enters phone & LinkedIn → toggles back to `under_18`** → state & Zod schema immediately strip phone/LinkedIn, hide fields, and guarantee verify page renders first name only.
3. **Admin revokes card while `/verify/[token]` link is opened (or bookmarked)** → immediately shows Revoked status with zero stale cached active state.
4. **Malformed / expired / non-existent `/verify/anything` or duplicate case-variant email (`User@Example.com` vs `user@example.com`)** → normalized email catches duplicate; malformed token renders clean Invalid state without crashing.
5. **User enters `/verify-email` directly with no pending registration, or refreshes mid-wizard / mid-reveal** → gracefully hydrates persisted draft/session from `localStorage` or redirects cleanly to `/join` with explanation.
