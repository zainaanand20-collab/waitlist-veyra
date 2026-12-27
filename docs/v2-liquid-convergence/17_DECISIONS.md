# VEYRA V2 — Architecture Decisions, Risks & Open Items

---

## 1. Locked Decisions (Inherited From V1 + Owner Refinements)

| ID | Decision | Status |
|---|---|---|
| **DEC-001** | Primary brand gold is `#C9A96B` (with `#EBE0A0` light gold, `#1F4A5A` deep teal, `#0E1A20` ink, `#F4EFE3` ivory). | **LOCKED** |
| **DEC-002** | Typography: `Jost` wordmark (`EYRA`) only; `Cormorant` editorial, `Manrope` UI, `Inter` forms/functional. | **LOCKED** |
| **DEC-003** | Opening V uses two distinct golden paths (`#C9A96B` + `#EBE0A0`) with deep teal & ivory surrounding environment. | **LOCKED** |
| **DEC-004** | Physical membership card stays opaque physical metal/cardstock — **never** translucent glass. | **LOCKED** |
| **DEC-005** | Prototype remains strictly local synthetic demo mode: zero live Supabase/Resend credentials, zero real user data, zero public V2 deployment (existing V1 Vercel preview left untouched). | **LOCKED** |
| **DEC-006** | `44586.mp4` and `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` **not fabricated** — flagged clearly as unlocated until founder provides them. | **LOCKED** |

---

## 2. Proposed V2 Design & Engineering Decisions (Pending Owner Approval)

| ID | Proposed Decision | Rationale & Trade-off |
|---|---|---|
| **DEC-V2-01** | **Initialise Git (`git init`) & commit V1 baseline before any V2 edits.** | Repo currently has no `.git` folder; guarantees safe rollback checkpoints across Phases 1–14. |
| **DEC-V2-02** | **British English house style** across all copy + singular role cards (`Professional`, `Student`, `Founder`, `Small Business`) under `"I am joining as a…"`. Drop US serial Oxford comma on short triads to match PDF p.5. | Directly resolves founder *"Fix the spellings"* request + `desktop-09` grammar mismatch. |
| **DEC-V2-03** | **Deferred `<Canvas>` boot (`requestIdleCallback` + `120ms` fallback)** displaying immediate SVG `FallbackStage` + painted hero HTML. | Fixes V1's `3,764 ms` SwiftShader FCP/LCP main-thread stall while letting hero copy + CTA work from Frame 0. Slight visual trade-off: `~100–250ms` SVG→WebGL cross-fade on load. |
| **DEC-V2-04** | **Single half-res FBO refraction RT (`0.5×` High / `0.75×` Ultra)** for `LG-01` Hero Optical Lens, **skipped** on `Medium`/`Low` & suspended outside Ch 0/1/7. | Delivers authentic convex optical refraction without tanking laptop/mobile GPU memory or frame rate. |
| **DEC-V2-05** | **Feature-detected Chromium SVG `<feDisplacementMap>` bezel edge filter** for `LG-02`/`LG-03` panels; Safari & Firefox receive calibrated Fresnel + `backdrop-filter: blur(20px)` + pointer sheen. | Prevents known Safari SVG backdrop filter rendering glitches while keeping sharp text inside every container. |
| **DEC-V2-06** | **Analytical 4-source `Pond Ripple` & domain-warped `Silk Page`** (zero heavy Navier-Stokes FBO). | Predictable `~0.1ms` GPU cost, instant reversibility, calm organic aesthetics suitable for senior executives. |
| **DEC-V2-07** | **Ivory clearing band at Ch 4 (`#F0E9DA` veil)** with automatic `Sunset Scroll` adaptive navigation switching (`LG-02 dark ↔ LG-03 ivory`). | Delivers V2 §21 full `Ink → Deep Teal → Champagne Gold → Ivory → Deep Teal` progression while guaranteeing `>13:1` Ink-on-Ivory contrast. |
| **DEC-V2-08** | **Zero new npm dependencies** — build all V2 effects on existing pinned stack (`three@0.183.2`, R3F `9.8.2`, Drei `10.7.9`, `gsap@3.15.1`, `motion@15.0.3`). | Protects peer compatibility (`three < 0.188.0` for `postprocessing@6.39.6`) and keeps bundle lean. |
| **DEC-V2-09** | **Exclude `Photo Trail`, `Glass Shatter`, `Follow Text`, `Scramble Text`.** | No real consented member portraits exist for *Photo Trail*; other 3 violate trust/luxury brand direction per V2 §16. |
| **DEC-V2-10** | **Keep `Card Studio` free of hard `floorMat` band**, raise `Studio Small 09` `environmentIntensity` `0.48 → 0.78`, smooth bevel & lower Bloom (`threshold: 1.28, intensity: 0.14`). | Directly resolves V1's dull beige Ivory card, harsh horizontal floor seam, mobile stippled rim aliasing, and reveal yellow hotspot dot. |

---

## 3. Open Questions / Items for Owner Confirmation at Planning Gate

1. **Missing Reference Files (`44586.mp4` & `10 Website Effects...pdf`):** Please attach or place them in `C:\Users\taras\Downloads\` if you want us to inspect exact frame timing/prompts before Phase 5–6. Otherwise, we proceed using the V2 master prompt §§16–24 + `21st`/`uidiscovery` research.
2. **British vs Indian/US micro-choices (`C-14`, `C-22`):** Confirm switching `"Resume & Interviews"` → `"CV & Interviews"` and removing `"mentors"` from Ch 2 subtitle (`"Retired leaders, engineers, clinicians and operators."`).
3. **HDRI Compression Experiment (Phase 12):** Confirm permission to generate a lighter `512×256` derivative of `ferndale_studio_09_1k.hdr` (CC0) locally alongside the 1K original if side-by-side reflection parity passes (cuts initial HDRI payload by ~70%).
4. **Physical Mobile Device Testing:** Only headless desktop/mobile Chromium emulation (`SwiftShader`) is available locally — confirm you understand real iPhone Safari / Android Chrome GPU benchmarks remain a post-handoff manual check (we will document this transparently in `12_KNOWN_LIMITATIONS/`).

---

## 4. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Extra FBO refraction pass slows integrated GPUs / headless SwiftShader | Medium | High | Strict tier gating (`Ultra`/`High` only), half-res RT, active only in Ch 0/1/7, one-way EMA hysteresis downgrade at `<24 FPS` for `3s`. |
| SVG `backdrop-filter: url(#...)` blurs text or glitches in Safari/Firefox | Medium | High | Text always rendered in sibling node outside filter; `@supports` Chromium desktop guard; clean Fresnel+blur fallback elsewhere. |
| `Sunset Scroll` Ivory transition reduces mid-scroll text contrast | Medium | High | Ivory veil uses sharp readability curve (`smoothstep(0.56, 0.61)`) + explicit dark Ink text strictly inside the veil container + adaptive `data-surface` nav flip. |
| Editing copy breaks existing Vitest or Playwright selectors | Low | Low | Update matching test assertions atomically in Phase 1; verify all tests green before Phase 2. |
| No Git history if workspace crashes mid-refactor | High *(until Phase 1)* | High | First action upon approval: `git init` + clean V1 commit checkpoint, then commit after every phase. |
