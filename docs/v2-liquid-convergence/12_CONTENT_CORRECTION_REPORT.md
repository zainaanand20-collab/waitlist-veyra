# VEYRA V2 — Content, Spelling & British-English Correction Report

**Audit Method:** Automated indentation-clean scanner (`audit_copy.py`) across every `.ts`, `.tsx`, and `.css` file under `src/` (excluding `src/tests`), paired with manual line-by-line review of all rendered copy in `qa-captures/` PNGs and `VEYRA waitlist and membership card build brief.pdf` p.5.  
**House Style:** Consistent **British English** throughout prose, UI, emails, metadata, aria-labels, and exported card PNGs — while preserving exact locked brand wording (`VEYRA`, `Where Experience Continues.`, `Founding member card`, `Claim your founding card`, `Join the waitlist`, `Your experience isn’t done yet.`, `You’re on the list. Welcome to VEYRA.`, `Get my card`).  
**Serial (Oxford) Comma Rule:** Align with PDF p.5 style — drop gratuitous US Oxford commas on short triads (`"students, founders and small businesses"` matches PDF `"professional, student, founder or small business"`), keeping commas only where needed to prevent ambiguity.  
**Legal Meaning Safeguard:** Zero silent legal changes; `/privacy` retains draft banner, `13 May 2027` India milestone, and waitlist-not-credentials disclaimer verbatim in substance.

---

## 1. Confirmed Corrections Queue (Original → Corrected)

| # | Route / File & Line | Original Text | Corrected Text | Reason | Status |
|---|---|---|---|---|---|
| C-01 | `src/components/onboarding/JoinWizard.tsx:411-431` (seen in `desktop-09-join-step1.png`) | Legend: `I am joining as a…` + Buttons: `Professionals`, `Students`, `Founders`, `Small Businesses` | Legend: `I am joining as a…` + Buttons: `Professional`, `Student`, `Founder`, `Small Business` *(via `ROLE_LABELS[aud.id]`)* | **Grammar mismatch** (singular article *"a…"* + plural noun!) | Queued (Phase 1) |
| C-02 | `src/components/onboarding/JoinWizard.tsx:471` | `…suppress behavioral tracking…` | `…suppress behavioural tracking…` | US → **British English** spelling | Queued (Phase 1) |
| C-03 | `src/app/privacy/page.tsx:64` | `…targeted ads or behavioral tracking…` | `…targeted ads or behavioural tracking…` | US → **British English** spelling | Queued (Phase 1) |
| C-04 | `src/app/privacy/page.tsx:61` | `We save <code>age_group</code> to enforce stricter defaults automatically.` | `We save your age group to enforce stricter defaults automatically.` | Remove raw database column name from user-facing privacy prose | Queued (Phase 1) |
| C-05 | `src/app/privacy/page.tsx:49` & `HomeExperience.tsx:494` | `Founding Member Card` | `founding member card` | Consistent lowercase matching PDF p.5 `"founding member card"` | Queued (Phase 1) |
| C-06 | `src/components/card/CardExportModal.tsx:104` | `…(no WebGL artifacts, crisp typography & scannable QR).` | `…(no WebGL artefacts, crisp typography and scannable QR).` | US → **British English** (`artefacts`) + prose `"and"` | Queued (Phase 1) |
| C-07 | `src/components/layout/SiteFooter.tsx:237` | `3D Asset Attribution & Licenses` | `3D Asset Attribution & Licences` | US → **British English** noun (`licences`) | Queued (Phase 1) |
| C-08 | `src/components/layout/SiteFooter.tsx:244, 258` | `…re-materialized in VEYRA palette.` | `…re-materialised in the VEYRA palette.` | US → **British English** (`re-materialised`) + article `"the"` | Queued (Phase 1) |
| C-09 | `src/components/layout/SiteFooter.tsx:355` | `…your browser's localStorage.` | `…your browser’s local storage.` | Curly apostrophe + plain English instead of camelCase identifier | Queued (Phase 1) |
| C-10 | `src/lib/card/render-card.ts:22` | `.toLocaleDateString("en-US", { month: "short", year: "numeric" })` | `.toLocaleDateString("en-GB", { month: "short", year: "numeric" })` | Match British English locale (`DEC 2026` / `SEPT 2026` GB format) | Queued (Phase 1) |
| C-11 | `src/lib/card/render-card.ts:612` (`sample-export-square.png`) | `` `${data.memberNo}  ·  Waitlist Membership (Not Verified Credentials)` `` | `` `${data.memberNo} · Waitlist membership (not verified credentials)` `` | Remove double spaces + sentence case consistency | Queued (Phase 1) |
| C-12 | `src/lib/card/render-card.ts:604-607` (`sample-export-square.png`) | Square QR-back export prints `"Where Experience Continues."` twice (on card back AND below card) | On `side === "back"` square export, display `VEYRA · Founding Member Verification` below card (keep `"Where Experience Continues."` on front square & story exports) | Remove duplicate tagline right below itself | Queued (Phase 1) |
| C-13 | `src/design/tokens.ts:35` & `src/app/layout.tsx:41` | `…students, founders, and small businesses…` | `…students, founders and small businesses…` | Align triad punctuation with PDF p.5 style | Queued (Phase 1) |
| C-14 | `src/design/tokens.ts:183` | `"Resume & Interviews"` | `"CV & Interviews"` | Match British / Indian English (or confirm preference with founder — see `17_DECISIONS.md`) | Queued (Phase 1 — confirmable) |
| C-15 | `src/design/tokens.ts:194` | `"Go-To-Market"` | `"Go-to-Market"` | Correct title hyphen capitalisation | Queued (Phase 1) |
| C-16 | `src/components/onboarding/VerifyClient.tsx:222` | `Sent to {email}. Codes expire in 10 minutes.` | `Simulated code generated for {email}. Codes expire in 10 minutes.` | Honest prototype wording (no real email sent) | Queued (Phase 1) |
| C-17 | `src/components/verify/VerifyPublicClient.tsx:35` | `Opaque Token` badge | `Public Check` badge | Remove developer jargon from public verification card | Queued (Phase 1) |
| C-18 | `src/components/verify/VerifyPublicClient.tsx:50` | `First name only displayed for younger member protection.` | `Only the member’s first name is displayed to protect younger members.` | Natural British editorial grammar | Queued (Phase 1) |
| C-19 | `src/components/verify/VerifyPublicClient.tsx:108-115` | `We couldn’t verify this token.` | `We couldn’t verify this link.` | Plain human phrasing (security note still explains opaque links beneath) | Queued (Phase 1) |
| C-20 | `src/components/card/MyCardClient.tsx:115` | `Check the Demo Inbox for your simulated access link.` | `Open the Demo Inbox to view your simulated access link.` | Match UK tone + direct action wording | Queued (Phase 1) |
| C-21 | `src/components/onboarding/JoinWizard.tsx:265` | `Please complete the simulated verification check.` | Keep (`check` is standard British English noun; add clarity: `"Please tick the simulated verification check."`) | Natural UK idiom (`tick`) | Queued (Phase 1) |
| C-22 | `src/components/home/HomeExperience.tsx:335` | `Retired leaders, engineers, clinicians, operators, mentors.` | `Retired leaders, engineers, clinicians and operators.` | Avoid `"mentor"` ambiguity until founders confirm marketplace terminology (matches PDF p.5 *"retired professionals"*) | Queued (Phase 1 — confirmable) |
| C-23 | `src/components/onboarding/RevealClient.tsx:138` | `Demo Synthetic Card` | `Synthetic Demo Card` | More natural English adjective order | Queued (Phase 1) |
| C-24 | `src/components/admin/AdminClient.tsx:222` | `All statuses` | `All statuses` *(valid British/US plural — retain)* | Reviewed — no change needed | Verified |
| C-25 | Code comments / internal (`demo-repo.ts:608`, `privacy.ts:18,48`, `globals.css:146`, `FoundingCard3D.tsx:368`) | `behavioral`, `minimized`, `honoring`, `Honor`, `isn't` | `behavioural`, `minimised`, `honouring`, `Honour`, `isn’t` (prose comments only; **keep CSS properties `behavior`, `color`, `center` untouched!**) | Tidy consistency across comments too | Queued (Phase 1) |

*(Note: `"colors"`, `"transition-colors"`, `"justify-center"`, `"textAlign = 'center'"`, `"normalize("` in GLSL, and `"neutralized"` variable name in `privacy.ts` are **code syntax / CSS / GLSL** — strictly left unchanged!)*

---

## 2. Exact Locked Copy Preserved Verbatim (PDF p.5 & p.6)

- `VEYRA`
- `Where Experience Continues.`
- `Your experience isn’t done yet.`
- `Claim your founding card`
- `Join the waitlist.`
- `Get my card`
- `You’re on the list. Welcome to VEYRA.`
- `Join as a professional, student, founder or small business.`
- `Get your VEYRA founding member card.`
- `Be among the first to hear when we open.`
- `This card confirms waitlist membership, not verified professional credentials.`
- Email templates (`Your VEYRA code`, `Your founding card is ready`, `Your details are deleted`) — preserved verbatim.
- `13 May 2027` parental-consent deadline — preserved verbatim.
- Legal notice draft disclaimer — preserved verbatim.

---

## 3. Additional Copy Polish Checked & Cleared

- **`src/components/layout/SiteHeader.tsx`:** Clean (`Vision`, `People`, `Card`, `My Card`, `Admin`, `Claim card`). Note offline banner uses `"Changes are saved locally in draft mode and will retry once connected."` — accurate and clear.
- **`src/app/error.tsx` & `src/app/not-found.tsx`:** `"Something interrupted the experience."` & `"This path doesn’t converge here."` — clean, on-brand, curly apostrophe already used!
- **`src/lib/repo/demo-repo.ts:179`:** `"Use “Access my card” to receive a private demo link."` → align exact link text in UI (`"Retrieve my existing card →"` in `JoinWizard.tsx:388` → rename to `"Access my card →"` so instruction & button match identically!). Add as **C-26**.
