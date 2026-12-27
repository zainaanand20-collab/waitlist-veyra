# VEYRA — Acceptance Criteria & Verification Matrix

A phase or requirement is **not complete** until the listed automated check or visual screenshot audit passes *after the final mutation*. Stale results do not count.

---

## 1. Functional Acceptance Gates

| Gate ID | Area | Observable Pass Criterion | Verification Method |
|---|---|---|---|
| `AC-01` | Intro & CTA Availability | Primary CTA `"Claim your founding card"` is visible, unblocked, and clickable within `< 1 s` of first paint (even before Ch 0 finishes). `Play`, `Pause`, and `Skip` controls work reliably. | Playwright E2E + first-paint screenshot |
| `AC-02` | Chapter 0–2 Convergence | Two distinct paths (warm Gold + Deep Teal/Ivory) converge into the crisp beveled V, then E·Y·R·A rise in stagger; scroll moves camera cleanly through Ch 2 separation & reconnection. | Playwright screenshots + video frame check |
| `AC-03` | Chapter 3 Audience Selector | Clicking/arrow-keying Professionals, Students, Founders, Small Businesses updates copy, shifts 3D highlight/lighting, and passes selected `?role=` cleanly into `/join`. | Playwright E2E + 4 screenshots |
| `AC-04` | Chapter 4 Card Showcase | Labeled `"SAMPLE"` before registration; both Deep Teal+Gold and Ivory+Teal variants inspectable with tilt, drag rotate, accessible Flip button (front/back QR), and zoom bounds without trapping page scroll. | Playwright E2E + 4 screenshots (2 variants × 2 sides) |
| `AC-05` | Registration Conditional Logic | `years_experience` shown & required **only** for `professional`. Under-18 (`under_18`) hides **and** Zod-rejects `phone` & `linkedin_url`. Privacy and marketing checkboxes start **unchecked** and stay separate. Zero government ID/bank fields. | Vitest Zod suite + Playwright E2E (adult pro + under-18 student) |
| `AC-06` | Duplicate Email & Form State | Re-submitting an existing email returns friendly duplicate-email recovery state (offer to retrieve card / resend code) without leaking PII; stepping back preserves entered values. | Playwright E2E |
| `AC-07` | OTP Verification | 6-digit paste fills all cells; arrow/backspace nav works; wrong code shows inline error + lockout after max attempts; expired state triggers cleanly; Demo Inbox displays exact PDF code email text; resend countdown resets OTP. | Vitest + Playwright E2E |
| `AC-08` | Card Reveal (Ch 7) | Upon OTP success, 10-beat sequence runs without confetti: panel recedes → V draws → camera pushes in → card pivots into key light → single metallic gold sweep → settles into interactive float with action buttons. | Recorded Playwright WebM + frame audit |
| `AC-09` | Member Number & Token Security | Member number matches `/^VYR-\d{6}$/` (marked demo in prototype); `qr_token` is CSPRNG opaque (`>= 24` chars, never contains `member_no`). | Vitest unit tests |
| `AC-10` | Deterministic PNG Export | Exports exact `1080×1080` and `1080×1920` PNG files directly from 2D Canvas (never WebGL screenshot), zero clipped text on long names (32+ chars), QR decodes cleanly back to `/verify/[token]`. | Vitest / Node PNG dimension + QR decode check |
| `AC-11` | My Card & Data Rights | Shows card, allows flip/download/share, edit/correct details, unsubscribe marketing, and **Delete my data** (removes member, invalidates card/token, adds exact PDF Deleted email preview to Demo Inbox, renders confirmation). | Playwright E2E |
| `AC-12` | Public Verification | `/verify/[token]` shows **Valid** (active), **Revoked** (after admin revoke), and **Invalid** (unknown token) states; includes waitlist-not-credential disclaimer; under-18 displays **first name only**; zero email/phone/LinkedIn/city leaked. | Vitest serializer test + Playwright E2E all 3 states |
| `AC-13` | Privacy Notice | Readable mobile-first `/privacy` page labeled `DRAFT — PENDING LEGAL REVIEW` mentioning what, why, retention, contact, India 13 May 2027 under-18 rule, withdrawal & deletion actions. | Playwright screenshot (mobile + desktop) |
| `AC-14` | Admin Dashboard | Synthetic data clearly labeled; search, role & status filters work; member detail drawer shows consent status; Revoke/Reinstate toggles `/verify/[token]` live; CSV export sanitizes formula characters (`=+-@`); `admin_log` records actions; Reset Demo Data restores seed cleanly. | Vitest CSV sanitizer + Playwright E2E |
| `AC-15` | Emails & System States | All 3 exact PDF email templates visible in Demo Inbox; designed states verified for loading, empty, duplicate email, invalid OTP, expired OTP, revoked, invalid token, offline toggle, unexpected error boundary, deleted confirmation. | Playwright screenshot gallery |

---

## 2. Visual, 3D & Brand Quality Gates

| Gate ID | Criterion | Pass Condition |
|---|---|---|
| `VQ-01` | Originality & Restraint | Zero bento grids, zero rainbow neon remnants from `quantum_knot.glb`, zero stock avatars, zero fake traction metrics, zero confetti, zero neural brain motifs. |
| `VQ-02` | Card Material Realism | Physical beveled card edge, responsive HDRI reflections (`Ferndale Studio 09` teal, `Studio Small 09` ivory), subtle `Metal048B` satin roughness on gold mark, crisp legible face texture. |
| `VQ-03` | Typography & Contrast | Computed fonts match Cormorant / Manrope / Inter / Jost wordmark; WCAG 2.1 AA contrast (`>= 4.5:1` small text, `>= 3:1` large) checked on dark Ink, Teal card, Ivory card, and Privacy sheet. |
| `VQ-04` | No Overlaps / Clipping | Zero overlapping text/3D focal collisions, zero clipped headers/CTAs, zero horizontal overflow (`scrollWidth <= innerWidth`) at `360px`, `390px`, `430px`, `768px`, `1024px`, `1366px`, `1440px`, `1920px`. |
| `VQ-05` | Asset Licensing & Attribution | Only `quantum_knot_opt.glb`, `torus_knot_opt.glb` (mutually exclusive), local Poly Haven HDRs, local ambientCG maps, and procedural meshes used; CC-BY-4.0 credits displayed in footer Credits modal & manifest. |
| `VQ-06` | WebGL Fallback & Reduced Motion | Disabling/mocking WebGL loss renders usable static branded fallback; `prefers-reduced-motion: reduce` stops continuous camera drift & sheen loops while keeping entire journey functional. |

---

## 3. Technical & Performance Gates

| Gate ID | Check | Target / Pass Condition |
|---|---|---|
| `PQ-01` | Type Check | `pnpm exec tsc --noEmit` exits `0` |
| `PQ-02` | Lint | `pnpm lint` exits `0` (zero errors) |
| `PQ-03` | Unit Tests | `pnpm test` (Vitest) passes 100% |
| `PQ-04` | Production Build | `pnpm build` exits `0`; zero secret keys in `.next/static` |
| `PQ-05` | E2E Suite | `pnpm exec playwright test` passes across desktop + mobile viewports |
| `PQ-06` | Payload Budget | Initial compressed critical JS/CSS measured & documented (goal `< 500 KB` gzipped where practical); initial 3D asset `< 1.5 MB` compressed (`quantum_knot_opt.glb <= 220 KB`, `torus_knot_opt.glb <= 95 KB`). |
| `PQ-07` | Load Speed & FPS | Measure actual mobile LCP/TTI/frame time honestly in headless + throttled profile; report exact numbers and any deviations from `< 3.0 s` / `60 FPS desktop` / `30 FPS mobile` targets without inflation. |

---

## 4. Founder Quality Scorecard (Evaluated Honestly at Phase 10)

Each dimension scored **strictly from evidence** (actual screenshots, recordings, Lighthouse/Playwright measurements, and defect log) across: Originality, Brand Identity, 3D Rendering Quality, Animation Choreography, UI/UX, Interactivity, Responsiveness, Performance, Functional Completeness, Code Quality. Any shortfall below `9.7/10` is explicitly reported alongside root cause and remediation.
