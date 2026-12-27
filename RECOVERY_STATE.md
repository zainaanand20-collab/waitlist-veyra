# VEYRA — Recovery State

**Checkpoint:** `V4-RELEASE-PROD-DEPLOYED`  
**Date:** 2026-12-27  
**Workspace:** `c:\Users\taras\Documents\Veyra`  
**Branch:** `master` (`e06da3a` — local Git only, zero remote)  
**Rollback Tag:** `v3-rollback` → `5bd10e1` *(preserved untouched)*

---

## Live Services & Artifacts
- **Production URL:** `https://veyra-prototype-sigma.vercel.app`
- **Deployment URL:** `https://veyra-prototype-izpkljgtp-tarasinghsikh1903-9152s-projects.vercel.app`
- **Deployment ID:** `dpl_DvNqrrWoXMP2uLfM1Y4VeSSAQxMU` (`READY`)
- **Inspector URL:** `https://vercel.com/tarasinghsikh1903-9152s-projects/veyra-prototype/DvNqrrWoXMP2uLfM1Y4VeSSAQxMU`
- **CP5 Review Archive:** `C:\Users\taras\Downloads\VEYRA_V4_ARTISTIC_REFINEMENT_REVIEW.zip` (`43.72 MB`, `53` files — pre-`e06da3a` selector copy)
- **V3 Archive (Unmodified):** `C:\Users\taras\Downloads\VEYRA_V3_LIQUID_EXPERIENCE_REVIEW.zip` (`5bd10e1`)
- **V2 Archive (Unmodified):** `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` (`91859f6`)

## Verified Release Checks (`e06da3a`)
- `pnpm typecheck`: `0` errors
- `pnpm lint`: `0` errors, `0` warnings
- `pnpm test`: `14/14` Vitest passed (`src/tests/unit/domain.test.ts`)
- `pnpm build`: `11/11` routes (`/` **`11 kB` / `220 kB FLJS`**)
- Client bundle secret scan: `0` real secrets (only Three.js `RE_*` shader identifiers & Next.js `RE_REACT_LOADABLE_MANIFEST` / `RE_NOT_FOUND_ROUTE_ENTRY`)
- Synthetic demo check: `.env.local` absent; `RESEND_API_KEY` disabled in `adapter.ts`
- Release Playwright QA (`qa-captures/v4/release/release-qa-report.json`):
  - `errors: []`
  - `selectorTextDesktop`: `"STUDENT · FOUNDER · SMALL BUSINESS Ivory & Teal"`
  - `selectorTextMobile`: `"STUDENT · FOUNDER & SMALL BUSINESS Ivory & Teal"`
  - `overflows`: `320×568: 0`, `360×800: 0`, `390×844: 0`, `414×896: 0`
  - `touchAction: "none"`, `dragScrollDeltaY: 0`
  - `mobileReverseOk: true`, `desktop609ReverseOk: true`
  - `exports`: `story 1080×1920`, `squareFront 1080×1080`, `cardFront 1012×638`, `cardBack 1012×638`
  - `routes`: `/my-card`, `/verify/*`, `/privacy`, `/admin` all `200`
- Live browser QA (`https://veyra-prototype-sigma.vercel.app`): HTTP 200, no login prompt, desktop (`1440×900`) & mobile (`390×844`) verified cleanly.

## Known Limitations
1. Real-device GPU frame pacing on **Dell i7-1355U (Iris Xe)** and **Samsung Galaxy S22** remains unmeasured (local captures ran on headless Chromium / SwiftShader CPU).
2. On legacy `320×568` screens, the `Reset` icon button sits right at the bottom fold edge (`360/390/414px` fit all controls + CTA simultaneously).
3. Direct anchor navigation to `/#card-studio` on mobile can initially land with controls near the top until framed; smooth anchor scrolling or framing settles cleanly.
4. Aborted Next.js RSC prefetch requests (`ERR_ABORTED` on `/verify/..._rsc=`) may appear in browser devtools during rapid scrolling/navigation (harmless Next.js cancellation).
5. Vercel CLI output still reports `deploymentProtection: ["vercel_authentication"]` at project metadata level, though the live browser session loaded HTTP 200 without prompting; verify in **Vercel Settings → Deployment Protection** if external incognito viewers report a login gate.
6. Original reference files (`44586.mp4` and the 10-effects PDF) were not available on disk during V3/V4 sessions.
7. Legal review, parental consent workflows, production auth, database, and email delivery remain intentionally out of scope for this synthetic founder presentation prototype.

## Rollback Procedure
```powershell
git checkout v3-rollback
# or inspect diff against V3: git diff v3-rollback..e06da3a
```
