# VEYRA — Project Status

**Last Updated:** 2026-12-27 (Local)  
**Active Milestone:** **`VEYRA V4 — Artistic Refinement`**  
**Active Gate:** **RELEASED TO PRODUCTION (Synthetic Demonstration Prototype)**

---

## Live Production Release
- **Production URL:** `https://veyra-prototype-sigma.vercel.app`
- **Deployment URL:** `https://veyra-prototype-izpkljgtp-tarasinghsikh1903-9152s-projects.vercel.app`
- **Deployment ID:** `dpl_DvNqrrWoXMP2uLfM1Y4VeSSAQxMU` (`READY`, `production`)
- **Final Git Commit:** **`e06da3a`** (`master`, local Git only — no remote push)
- **Rollback Checkpoint:** Tag **`v3-rollback`** → **`5bd10e1`** (preserved untouched)
- **Mode:** Strictly **synthetic demonstration mode** (no `.env.local`, no live credentials, no real email sending, no production auth, no live personal data collection)

---

## Milestone History
- **V1 Prototype:** Complete (local commit `6d4b419`).
- **V2 — Liquid Convergence:** Complete, archived at commit `91859f6` (`VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip`). Independent review ~**7.7 / 10**.
- **V3 — The Liquid Experience:** Complete, committed at **`5bd10e1`** (tagged **`v3-rollback`**), `VEYRA_V3_LIQUID_EXPERIENCE_REVIEW.zip`. Independent live-browser review ~**8.2 / 10**.
- **V4 — Artistic Refinement (CP1–CP5 + Final Release `e06da3a`):**
  - Direction C (*Calligraphic Liquid Silk & Blown Sapphire Glass*) hero sculpture, contour-arch Liquid Glass navigation (Admin removed from header, kept in footer), deterministic DOM-rect scroll ownership (`src/scene/homeScrollState.ts`), 4 bespoke satin-gold & sapphire audience metaphors, right-corridor Ivory curves + concentric-etched Leica-style optical lens, zero ghost card behind Closing, compact sticky mobile Card Studio showroom (`320–414px`, `touch-action: none`).
  - Final release correction **`e06da3a`**: Responsive Ivory & Teal card selector explicitly includes **Small Business** (`"Student · Founder · Small Business"` on desktop/tablet; `"Student · Founder / & Small Business"` on mobile) without clipping or dropping any eligible audience group.
  - Verified locally (`tsc 0`, `eslint 0/0`, `vitest 14/14`, `next build 11/11`, clean secret scan, pixel-exact PNG exports `1080×1920`, `1080×1080`, `1012×638` front+back, `0px` mobile overflow across `320–414px`, `dragScrollDeltaY: 0`, `mobileReverseOk: true`, `desktop609ReverseOk: true`) AND verified live in a real browser across desktop (`1440×900`) and mobile (`390×844`).
