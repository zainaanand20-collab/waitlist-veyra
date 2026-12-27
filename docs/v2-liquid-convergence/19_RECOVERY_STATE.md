# VEYRA V2 — Recovery State

**Checkpoint:** `V2-PLAN-COMPLETE` (Pre-Implementation Gate)  
**Date:** 27 December 2026  
**Workspace:** `C:\Users\taras\Documents\Veyra`

---

## Safe State Summary

- **V1 Production Build:** Intact (`BUILD_ID: Gw0SWw9BX2UslVNlWcyv2`), zero V2 edits made to `src/`, `public/`, `package.json`, `next.config.ts`, or `supabase/`.
- **V1 Vercel Preview:** Untouched at `https://veyra-prototype-sigma.vercel.app` (`vercel_authentication` ON). **Do NOT redeploy during V2.**
- **Background Tasks / Servers:** None running (temporary V1 baseline server on port `3107` killed cleanly inside `finally` block of `capture_v1_baseline.js`).
- **Git Status:** Not initialised yet — **Phase 1 Step 1** must run `git init` and commit the clean V1 snapshot before editing any code.
- **New Artefacts Saved During V2 Planning:**
  - `docs/v2-liquid-convergence/01_CURRENT_EXPERIENCE_AUDIT.md` through `19_RECOVERY_STATE.md` (all 19 docs complete).
  - `qa-captures/v1-baseline/v1-homepage-scroll.webm` (`6,250,880 B`)
  - `qa-captures/v1-baseline/v1-baseline-metrics.json` (`1,175 B`)
  - `qa-captures/v1-baseline/v1-tablet-768-hero.png` (`321,113 B`)
  - `qa-captures/v1-baseline/v1-tablet-768-mid.png` (`146,737 B`)
  - `qa-captures/v1-baseline/v1-tablet-1024-hero.png` (`316,148 B`)
- **Scratch Scripts (outside repo, persisted in conversation artifact dir):**
  - `C:\Users\taras\.gemini\antigravity\brain\1de6a716-831e-492c-8221-8fce878a10a7\scratch\audit_copy.py`
  - `C:\Users\taras\.gemini\antigravity\brain\1de6a716-831e-492c-8221-8fce878a10a7\scratch\capture_v1_baseline.js`

---

## Exact Resume Instruction (After Owner Approval)

1. Check whether owner supplied `44586.mp4` or `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf`. If provided, inspect them first and fold any adjustments into `03_REFERENCE_ANALYSIS.md` / Phases 5–8 before coding.
2. Execute **Phase 1** ([15_IMPLEMENTATION_ROADMAP.md](./15_IMPLEMENTATION_ROADMAP.md)): `git init` + V1 snapshot commit, then apply `C-01..C-26` from [12_CONTENT_CORRECTION_REPORT.md](./12_CONTENT_CORRECTION_REPORT.md).
3. Proceed sequentially through Phases 2 → 14, keeping `18_PROJECT_STATUS.md` and this file updated after every phase.
4. End at Phase 14 with `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` + live localhost URL (NO public deployment).

## Environment Quick Reference
- Windows PowerShell 5.1 (use `;` and check `$LASTEXITCODE`, never `&&` or `||`)
- Node `v26.4.0`, pnpm `12.9.1`, Python `3.12.10`
- Local Playwright Chromium: `%LOCALAPPDATA%\ms-playwright\chromium-1259\chrome-win64\chrome.exe`
- Pinned `three@0.183.2` (must stay `< 0.188.0` for `postprocessing@6.39.6`)
- Test port: `3107` (`127.0.0.1`)
