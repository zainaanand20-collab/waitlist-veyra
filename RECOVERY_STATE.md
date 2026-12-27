# VEYRA — Recovery State

**Checkpoint:** `V4-CP5-COMPLETE-LOCAL-REVIEW` (Local Only — NO Public Deploy for CP5)  
**Date:** 2026-12-27  
**Workspace:** `c:\Users\taras\Documents\Veyra`  
**Branch:** `master` (local Git only, zero remote, zero push)  
**Rollback Tag:** `v3-rollback` → `5bd10e1`

---

## Live Services & Artifacts
- **V4 CP5 Local Preview Server:** `http://127.0.0.1:3108` (`next start -p 3108 -H 127.0.0.1`)
- **V4 CP5 Review ZIP:** `C:\Users\taras\Downloads\VEYRA_V4_ARTISTIC_REFINEMENT_REVIEW.zip`
- **V4 CP4 Vercel Production (Untouched — DO NOT overwrite with CP5 without approval!):** `https://veyra-prototype-sigma.vercel.app`
- **V3 Archive (Unmodified):** `C:\Users\taras\Downloads\VEYRA_V3_LIQUID_EXPERIENCE_REVIEW.zip` (`5bd10e1`)
- **V2 Archive (Unmodified):** `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` (`91859f6`)

## Verified Check Results (CP5 Post-Polish Build)
- `pnpm typecheck`: `0` errors
- `pnpm lint`: `0` errors, `0` warnings
- `pnpm test`: `14/14` Vitest passed (`src/tests/unit/domain.test.ts`)
- `pnpm build`: `11/11` routes (`/` **`10.8 kB` / `219 kB FLJS`**)
- Playwright QA (`qa-captures/v4/cp5/v4-cp5-report.json`):
  - `errors: []`
  - `replayJumpPx: 0`
  - `adminInHeaderNav: 0`, `adminInFooter: 1`
  - `mobileOverflows`: `320×568: 0`, `360×800: 0`, `414×896: 0`
  - `mobileTouchAction: "none"`, `mobileDragScrollDeltaY: 0`
  - `exportDims`: `story 1080×1920`, `squareFront 1080×1080`, `cardFront 1012×638`, `cardBack 1012×638`
  - `routeStatuses`: `/my-card`, `/verify/*`, `/privacy`, `/admin` all `200`
  - Videos: `v4-desk-uncut-forward-reverse.webm` (`9.89 MB`), `v4-mob-390-card-showroom-demo.webm` (`3.52 MB`)
  - Visually verified `v4-desk-p2-609-reverse.png` (Ivory QR back + `"Show front"`) & `v4-desk-06-closing.png` (zero ghost card).

## Open / Pending Owner Actions
1. Review `VEYRA_V4_ARTISTIC_REFINEMENT_REVIEW.zip` and live local preview `http://127.0.0.1:3108`.
2. Decide whether to deploy V4 Checkpoint 5 to production (`https://veyra-prototype-sigma.vercel.app`), overwriting CP4.
3. Run physical-device checks on **Dell i7-1355U Iris Xe** & **Samsung Galaxy S22** before asserting real-GPU 60fps performance.
4. Optionally check Vercel **Settings → Deployment Protection** if incognito browsers prompt login on `veyra-prototype-sigma.vercel.app`.
