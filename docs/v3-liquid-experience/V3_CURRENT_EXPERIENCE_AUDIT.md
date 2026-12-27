# VEYRA V3 — Current V2 Experience Audit

**Date:** 27 December 2026  
**Audited Baseline:** Commit `91859f6` (`VEYRA V2 — Liquid Convergence`, running live at `http://127.0.0.1:3107`)  
**Independent Design Baseline:** ~**7.7 / 10** (owner-reported independent review — explicitly accepted over V2's inflated `9.55 / 10` self-score!)  
**Status:** Planning Phase — **zero application code modified**.

---

## 1. Honest Re-Assessment of V2 Deficiencies (Code + Rendered Evidence)

| # | Observed V2 Flaw | Exact Source / Screenshot Evidence | Root Cause Identified |
|---|---|---|---|
| **A-01** | **Disconnected hero objects** (gold V, wireframe knot, floating glass lens, and 4 unrelated spline tubes) | `OpticalLens.tsx`, `KnotSculpture.tsx`, `ConvergingPaths.tsx`, `desktop-1920-hero.png` | `KnotSculpture` mounts 3 overlapping ghostly meshes at `z = -2.25` rotating independently; `ConvergingPaths` creates 4 disconnected `TubeGeometry` curves; `OpticalLens` floats independently at `z = 0.65`. Zero unified sculptural silhouette or physical contact. |
| **A-02** | **Glass lens obscures the V emblem** | `OpticalLens.tsx:26, 98–103`, `desktop-1920-hero.png`, `mobile-02-hero.png` | A `2.05 × 2.05` flat `PlaneGeometry` billboard centers on `(1.78, 0.08, 0.65)` directly **in front of** `VeyraEmblem3D` (`z = 0.12`), softening/blurring the brushed champagne-gold bevels it was meant to elevate. |
| **A-03** | **Muddy grey, brown & olive colour washes** | `SilkBackdrop.tsx:100–139`, `silkShader.ts:121–123`, `desktop-03-convergence.png`, `mobile-05-card-teal-front.png`, `hdri-512-teal-card.png` | **Colour-space defect:** Adding warm champagne gold (`#C9A96B`, RGB `0.79,0.66,0.42`) diffusely over cool abyssal teal (`#143542`, RGB `0.08,0.21,0.26`) inside `silkShader.ts` creates desaturated **olive-brown** midtones (`0.42,0.38,0.24`). Dark↔Ivory `mix()` blends through muddy grey. |
| **A-04** | **Glass panels read as ordinary rounded glassmorphism** | `globals.css:133–190`, `GlassSurface.tsx`, `desktop-04-audience-pro.png`, `desktop-18-verify-revoked.png` | Heavy opaque tint (`0.68–0.84` alpha) obscures live backdrop refraction; uniform `border: 1px solid rgba(...)` and identical rounded corners across header/tabs/panels/cards flatten hierarchy. |
| **A-05** | **Still feels like a conventional stacked landing page** | `HomeExperience.tsx`, `desktop-03/04/22/08` | Discrete `py-24 sm:py-36` sections, left-column card containers, and flat background washes interrupt the sensation of travelling continuously through one spatial world. |
| **A-06** | **Bright ribbons cross straight behind/through headings & body copy** | `ConvergingPaths.tsx:31–44`, `desktop-03-convergence.png`, `desktop-04-audience-pro.png`, `landscape-844x390-hero.png` | `envCurve` spans `x: -7.4 → +7.6` and `pourCurve` snakes diagonally right across left-aligned Cormorant headlines and `MEANING OF THE MARK` rows with no reading-zone clearance mask. |
| **A-07** | **Fixed navbar overlaps content on anchor scroll & tight viewports** | `SiteHeader.tsx:100–118`, `bp-320.png`, `desktop-08-footer.png`, `mobile-03-convergence.png`, `mobile-07-card-ivory-front.png` | Always-floating `60–66px` opaque-ish capsule at `top-3` sits permanently over upper hero sky and collides with scrolled headings/buttons; `scroll-mt` offsets are inconsistent. |
| **A-08** | **Membership card persists behind closing CTA / footer** | `FoundingCard3D.tsx:246–254`, `desktop-08-footer.png` | `edgeMat.opacity` uses frame-delta exponential lerp (`1 - exp(-14 * dt)` clamped at `dt <= 0.05`). Under low frame rates / instant jumps, the fading card takes multiple seconds and bleeds visibly across `"Join the founding waitlist."` and footer links! |
| **A-09** | **Audience sculptures look like primitive Three.js shapes** | `AudienceCompass.tsx:130–187`, `desktop-04-audience-pro.png`, `mobile-04-audience-pro.png` | Raw stacked `cylinderGeometry`, `octahedronGeometry`, `torusGeometry`, and `boxGeometry` arches lack chamfered craftsmanship, optical depth, or continuity with the hero sculpture. |
| **A-10** | **Mobile 3D framing inconsistent across viewports** | `VeyraEmblem3D.tsx`, `AudienceCompass.tsx`, `FoundingCard3D.tsx`, `bp-320.png`, `landscape-844x390-hero.png` | Ad-hoc magic-number mobile overrides (`y: 2.18, scale: 0.44`) drift when aspect ratio shifts (`320×568` vs `390×844` vs `844×390` landscape). |
| **A-11** | **Unverified real-device performance** | `14_PERFORMANCE_BUDGET.md` | All metrics came from headless Playwright SwiftShader CPU WebGL (`~1.6 FPS` software). Zero measurements exist on owner's Dell i7-1355U Iris Xe or Samsung Galaxy S22. |
| **A-12** | **FCP / LCP regressed heavily (`3,764 ms → 6,932 ms`, cold `9,340 ms`)** | `v2-perf-metrics.json` & **new `diag_v2_perf_and_404.js` telemetry** | **Empirically isolated below in §2** — CPU SDF PNG encoding + 3-pass R/G/B `backdrop-filter: url(#...)` compositor stalls + WebGL double-pass render starved first paint! |

---

## 2. Controlled V2 Performance Regression Diagnosis (`diag_v2_perf_and_404.js`)

Run against live V2 build at `http://127.0.0.1:3107` (Playwright Chromium 1259, `1440×900`, SwiftShader CPU):

| Variant | DCL | First Paint / FCP | Total Transfer | `hasCanvas` at +8s | `data-refract="true"` | Long Tasks Total | Max Single Long Task |
|---|---:|---:|---:|---:|---:|---:|---:|
| `V2_default_medium_sw` (`""`) | `2,828 ms` | **`9,340 ms`** | `456 KB` | `false` *(stalled!)* | `0` | `2,609 ms` | `2,131 ms` |
| `V2_low_no_fbo_no_knot` (`?quality=low`) | `1,037 ms` | **`2,008 ms`** | `1,028 KB` | `true` | `3` | **`8,090 ms`** | **`4,875 ms`** |
| `V2_fallback_zero_webgl` (`?quality=fallback`) | `1,148 ms` | **`2,212 ms`** | `890 KB` | `false` | `3` | **`1,801 ms`** | `300 ms` |

**Key Findings (Zero Guesswork):**
1. **Even with ZERO WebGL (`?quality=fallback`), `1,801 ms` of Long Tasks block hydration** because `GlassSurface.tsx` executes CPU SDF pixel loops (`256×256`, `2 × sdRoundedBox` per pixel = `~131k` calls × 3 instances = **`~393k` SDF calls**) + `canvas.toBlob("image/png")` + `new Image()` decoding + 3-pass R/G/B `<feDisplacementMap>` `<feBlend mode="screen">` SVG filters inside `backdrop-filter` right on mount!
2. With WebGL added (`?quality=low`), removing `OpticalLens` FBO & `KnotSculpture` brought FCP down **4.6× (`9,340 → 2,008 ms`)**, while shader compile / `backdrop-filter` interaction triggered a `4,875 ms` main-thread freeze.
3. **Asset network transfer (`512 KB`) was NOT the bottleneck** — main-thread CPU work and SVG/WebGL compositor thrashing were!

---

## 3. My Card & All-Routes 404 Investigation

Every single application route was probed directly via `diag_v2_perf_and_404.js` (`http://127.0.0.1:3107`):

| Route | HTTP Status | Failed Sub-requests | Console Errors |
|---|---:|---|---|
| `/` | `200` | `[]` | `[]` |
| `/join` | `200` | `[]` | `[]` |
| `/verify-email` | `200` | `[]` | `[]` |
| `/reveal` | `200` | `[]` | `[]` |
| **`/my-card`** | **`200`** | **`[]`** | **`[]`** |
| `/verify/vyr_demo_u2wA5yC8eG1jL4nQ7tV0xZ3m` | `200` | `[]` | `[]` |
| `/verify/vyr_demo_revoked_X1zA4cE7hJ0mP3rS` | `200` | `[]` | `[]` |
| `/verify/unknown-token-test-000` | `200` | `[]` | `[]` |
| `/privacy` | `200` | `[]` | `[]` |
| `/admin` | `200` | `[]` | `[]` |

**Conclusion:** `/my-card` has **no genuine 404 defect**. The lone `404` logged during V2 Batch 4 clip 17 came strictly from the intentional `/nonexistent-route-404` probe that verified `not-found.tsx` (`desktop-24-404.png`). *(We will keep real routes strictly separated from the intentional 404 test in V3 QA!)*

---

## 4. What Works & MUST Be Preserved

- Complete 5-step onboarding wizard, validation, duplicate-email handling, and separate unchecked privacy/marketing consents.
- Under-18 strict protections (no phone/LinkedIn, first-name-only public verify, `13 May 2027` note).
- Simulated OTP inbox, wrong/expired/resend flows, unique `VYR-000001+` numbering, opaque QR tokens.
- Deterministic 2D Canvas PNG card exporter (`1012×638`, `1080×1080`, `1080×1920`) with crisp typography and zero duplicate tagline.
- Public verification (Valid/Revoked/Invalid), My Card edit/unsubscribe/delete, Draft Privacy Notice, Admin Console (search/filter/revoke/reinstate/CSV/reset).
- `C-01..C-26` British English copy & locked VEYRA wording (`audit_copy.py`: 0 actionable prose hits).
- `512 × 256` HDRI derivatives (`-76%` size, verified visual parity) alongside preserved `1K` originals.
- Local zero-remote Git history (`6d4b419` → `e5265cb` → `91859f6`).
