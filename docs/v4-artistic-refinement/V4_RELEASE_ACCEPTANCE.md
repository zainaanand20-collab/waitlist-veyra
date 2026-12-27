# VEYRA V4 — Final Release Acceptance & Summary

**Release Commit:** `e06da3a` (`master`, local Git only)  
**Rollback Tag Preserved:** `v3-rollback` → `5bd10e1`  
**Live Production URL:** `https://veyra-prototype-sigma.vercel.app`  
**Deployment ID:** `dpl_DvNqrrWoXMP2uLfM1Y4VeSSAQxMU` (`READY`, `production`)  
**Mode:** Strictly Synthetic Demonstration Prototype (zero live credentials, zero real emails, zero production auth, zero live personal data collection)

---

## Final Release Change (`e06da3a`)
- **`src/components/home/HomeExperience.tsx`:** Updated the **Ivory & Teal** edition selector to explicitly include **Small Business** alongside **Student** and **Founder**:
  - Desktop/tablet (`≥ sm`): `STUDENT · FOUNDER · SMALL BUSINESS` / `Ivory & Teal` (single crisp line)
  - Mobile (`< sm`): `STUDENT · FOUNDER` / `& SMALL BUSINESS` / `Ivory & Teal` (two balanced lines, zero truncation, zero horizontal overflow down to `320px`)
- **`src/tests/e2e/veyra.spec.ts`:** Updated selector assertion to `/Student · Founder.*Small Business/i`.
- Zero visual, motion, Liquid Glass, shader, or scroll-architecture regressions introduced.

## Acceptance Results

### Static, Build & Security
| Check | Result |
|---|---|
| `pnpm typecheck` | **PASS** (0 errors) |
| `pnpm lint` | **PASS** (0 errors, 0 warnings) |
| `pnpm test` (Vitest) | **PASS** (14/14 unit tests) |
| `pnpm build` (Next.js 15.5.31) | **PASS** (11/11 routes; `/` `11 kB` / `220 kB FLJS`) |
| `.next/static` secret scan | **PASS** (0 live keys; only Three.js `RE_*` & Next.js `RE_*` identifiers) |
| Synthetic demo safeguard | **PASS** (no `.env.local`; Resend disabled in `adapter.ts`) |

### Local Release Regression (`release-qa-report.json`)
| Check | Result |
|---|---|
| Console / page errors | **PASS** (`[]`) |
| Desktop selector wording | **PASS** (`"STUDENT · FOUNDER · SMALL BUSINESS Ivory & Teal"`) |
| Mobile selector wording | **PASS** (`"STUDENT · FOUNDER & SMALL BUSINESS Ivory & Teal"`) |
| Horizontal overflow (`320 / 360 / 390 / 414px`) | **PASS** (`0px` all widths) |
| Card drag scroll lock | **PASS** (`touchAction: "none"`, `dragScrollDeltaY: 0`) |
| Reverse-scroll persistence (`390×844` & `1366×609`) | **PASS** (`mobileReverseOk: true`, `desktop609ReverseOk: true`) |
| PNG Exports | **PASS** (`1080×1920`, `1080×1080`, `1012×638` front + back) |
| Secondary routes | **PASS** (`/my-card`, `/verify/*`, `/privacy`, `/admin` all HTTP 200) |

### Live Production Browser QA (`https://veyra-prototype-sigma.vercel.app`)
- **Desktop (`1440×900`):** HTTP 200, no login prompt, Hero + 3D V sculpture, no Admin in header (`Admin Demo` in footer), clean Ch 2 & Ch 4 Ivory etched lens, Ivory & Teal selector includes `Small Business`, flip to QR back (`Show front`), zero ghost card on Closing / Footer, reverse scroll preserves Ivory & Teal QR back, zero console errors.
- **Mobile (`390×844`):** Zero horizontal overflow (`382px` body width), 3D card + all controls (`Student · Founder & Small Business`, Flip, Zoom In/Out, Reset, drag hint, CTA) visible together, switch + flip + reverse scroll persistence verified, `/join` loads cleanly in `"Synthetic Demo · No Real Data"` mode with zero console errors.

## Known Limitations
1. Real-device GPU frame pacing (**Dell i7-1355U Iris Xe**, **Samsung Galaxy S22**) remains unmeasured.
2. Legacy `320×568` vertical height places the `Reset` button right at the bottom fold edge (`360×800`, `390×844`, and `414×896` fit all controls + CTA together).
3. Direct mobile anchor load (`/#card-studio`) can initially land near controls before scrolling frames the full section header/stage.
4. Harmless cancelled Next.js RSC prefetch requests (`ERR_ABORTED` on `/verify/..._rsc=`) may appear in browser devtools during rapid navigation/scrolling.
5. Vercel CLI metadata still lists `deploymentProtection: ["vercel_authentication"]` (live browser loaded HTTP 200 directly; double-check **Settings → Deployment Protection** if external incognito guests ever hit a login gate).
6. Pre-launch items (legal/privacy review, parental consent, live DB/auth/Resend) remain out of scope for this founder presentation prototype.
7. Earlier review ZIP (`VEYRA_V4_ARTISTIC_REFINEMENT_REVIEW.zip`) captures Checkpoint 5 (`efc5778`) prior to the `e06da3a` selector wording tweak.
