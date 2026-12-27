# VEYRA V2 — Acceptance Criteria & Quality Scorecard Rubric

Target: **>= 9.7 / 10** evidence-backed rating across applicable dimensions (**never 10/10**, never inflated; every score cites concrete screenshot/video/test evidence + remaining limitations).

---

## 1. Mandatory Gate Criteria (Pass / Fail)

| ID | Criterion | Verification Method |
|---|---|---|
| **AC-01** | Zero prose spelling/grammar/US-English regressions (`C-01..C-26` resolved); exact locked brand copy & legal disclaimers intact | `audit_copy.py` + manual export PNG read + Playwright assertions |
| **AC-02** | Authentic Liquid Glass (`LG-01..LG-05`) implemented — WebGL SDF refraction lens + Fresnel + chromatic edge + pointer sheen + calibrated SVG/CSS fallbacks (NOT plain blur) | Code inspection + `06-v2-liquid-glass-lens.webm` + `05_LIQUID_GLASS_EFFECTS/` |
| **AC-03** | Zero rigid horizontal section box walls (`border-t` stacks / flat `floorMat` seam / opaque boxy header eliminated) | Before/after PNG comparison + `03-v2-homepage-full-scroll.webm` |
| **AC-04** | All 4 primary effects (`Liquid Glass`, `Silk Page`, `Pour Scroll` w/o ice cubes, `Pond Ripple`) + 4 supporting (`Sunset Scroll`, `Flashlight`, rigid `Book Flip`, `Magnetic Buttons`) working smoothly; excluded effects absent | All 20 motion recordings + source audit |
| **AC-05** | Fast scroll, reverse scroll, interrupted flips, and rapid tab switches stay glitch-free with zero stuck chapters | `04-v2-reverse-scroll.webm`, `05-v2-fast-scroll.webm`, Playwright tests |
| **AC-06** | Physical membership card stays opaque physical metal/cardstock — crisp Teal & **luminous Ivory** `#F4EFE3`, zero top-edge stippled aliasing, zero dead-centre bloom dot, zero overlapping badge | `desktop-05/06/07`, `mobile-05/07`, `reveal`, `12/13-v2-card-*.webm` |
| **AC-07** | Zero overlap/clipping across **10 breakpoints** (`320`–`2560px`) + tablet `768`/`1024` + landscape mobile `844×390` + zero horizontal overflow | Automated Playwright overflow sweep + visual inspection |
| **AC-08** | Awakening & Hero headline + CTA accessible from Frame 0; Play/Pause/Skip and Reveal Skip work; zero mandatory preloader | Playwright test + `02-v2-opening-awakening.webm` |
| **AC-09** | Full V1 functional regression clean: 5-step wizard, under-18 rules (`no phone/LinkedIn`, first-name-only verify, `13 May 2027` note), OTP invalid/expired/resend, PNG exports (`1012×638`, `1080×1080`, `1080×1920`), QR valid/revoked/invalid, My Card edit/unsubscribe/delete, Admin search/filter/revoke/reinstate/CSV/reset | `pnpm test` + `pnpm test:e2e` |
| **AC-10** | Accessibility & Fallbacks: WCAG 2.2 AA contrast targets, keyboard order, focus rings, `prefers-reduced-motion`, `prefers-reduced-transparency`, WebGL-unavailable `FallbackStage` | Automated checks + `19-v2-reduced-motion.webm` + `20-v2-low-fallback-tier.webm` |
| **AC-11** | Performance: `pnpm build` clean, FCP/LCP improved vs V1 `3.76s` SwiftShader stall, CLS `<= 0.1`, deferred HDRI/Canvas verified, zero console errors, zero leaked secrets | `10_PERFORMANCE_EVIDENCE/` JSON + secret scan |
| **AC-12** | Delivery package `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` built with all 12 numbered folders + local working URL provided + **NO public V2 deployment** | Archive inspection + live localhost check |

---

## 2. Independent 15-Dimension Scorecard Template (Filled Post-Phase 13)

Dimensions (each rated honestly out of 10 with evidence, defects, limitations, improvement opportunities):
1. Brand fidelity
2. Visual composition
3. Typography
4. Optical realism
5. Liquid Glass implementation
6. Motion fluidity
7. Spatial continuity
8. Interaction quality
9. Cinematic storytelling
10. Membership card presentation
11. Mobile experience
12. Accessibility
13. Performance
14. Functional reliability
15. Founder feedback compliance

*(All scores start `PENDING — NOT YET BUILT` until Phase 13 visual/video/test inspection completes.)*
