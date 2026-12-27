# VEYRA — Requirements Specification

**Source of Truth:** `VEYRA waitlist and membership card build brief.pdf` (6 pages, Draft dated 26 December 2026, prepared for Zaina Anand, Founder & CEO), extended creatively and technically by the Founder Prototype Brief.  
**Status:** Planning Gate (pending owner approval)  
**Scope Mode:** Founder-facing interactive prototype (local synthetic demo mode + production-ready architecture & SQL migrations; **no live Supabase/Resend credentials, no real visitor data collection, no public production deploy**).

> **Note on Missing Reference File:** PDF p.6 references `veyra_waitlist.html` ("shows the design, form and card download"). That file is not present in the workspace (`c:\Users\taras\Documents\Veyra`) or Downloads folder. This prototype builds the complete design, form, verification, card export, and admin system cleanly from the PDF and prompt specifications.

---

## 1. Product Scope Boundary

### In Scope (Prototype)
- Cinematic 3D interactive storytelling homepage (Chapters 0–8) centered on *The Convergence of Experience*.
- Multi-step waitlist onboarding with role/age-conditional validation and separated consents.
- Simulated 6-digit email OTP verification (10-minute expiry, resend countdown, mock email inbox preview clearly labeled as simulated).
- Precision 3D Founding Member Card showcase + deterministic HTML Canvas/SVG PNG export (`1012×638` logical ratio, `1080×1080` square, `1080×1920` story).
- Two distinct card variants (Deep Teal + Gold for Professionals; Ivory + Teal for Students, Founders, Small Businesses).
- Authenticated-style **My Card** screen (private link simulation, interactive inspect/flip/download/share, profile correction, marketing unsubscribe, delete-my-data flow).
- Public **QR Verification** page (`/verify/[token]`) using opaque random tokens (never sequential `VYR-000001`).
- Readable **Privacy Notice** page (clearly marked Draft pending legal review) with self-service data actions.
- **Admin Dashboard** (synthetic seeded dataset, search, role & status filters, member detail drawer, CSV export, card revocation, consent view, activity log, reset demo data).
- Email preview gallery (Code, Welcome, Deleted templates using exact PDF copy).
- All required system/edge states (loading, empty, duplicate email, invalid OTP, expired OTP, revoked card, invalid token, offline, unexpected failure, deleted confirmation).
- Production-ready Supabase SQL migration files (`members`, `cards`, `consents`, `referrals`, `events`, `admin_log`), RLS policies, and repository/service interfaces.

### Out of Scope (Explicitly Excluded)
- The future VEYRA marketplace (matching, messaging, booking, payments, reviews).
- Government ID or bank account collection (explicitly prohibited by PDF p.2).
- Real email dispatch via Resend or live Supabase production deployment.
- Live Apple Wallet (`.pkpass`) or Google Wallet passes (deferred post-launch per PDF p.2).
- Automated parental-consent verification workflow at launch (state modeled for 13 May 2027 deadline; no blocking parent step today per PDF p.4).
- Real bot-protection backend secret keys (client abstraction + mock verification gate prepared).
- Real two-factor admin authentication provider (UI state + architecture contract documented).
- Public analytics beacons or behavioral tracking (especially suppressed for under-18s).

---

## 2. Functional Requirements & Traceability IDs

| ID | Category | Requirement | Source | Priority | Prototype Verification |
|---|---|---|---|---|---|
| `REQ-BR-01` | Brand | Use Ink `#0E1A20`, Deep Teal `#1F4A5A`, Gold `#C9A96B` (conflict `#C9A961` logged in `DECISIONS.md`), Ivory `#F4EFE3`, Light Gold `#EBE0A0`. | PDF p.2, p.5 | Must | Design token check + screenshot audit |
| `REQ-BR-02` | Brand | Typography: Cormorant (editorial), Manrope (UI), Inter (forms/functional), Jost (wordmark only). | PDF p.2, p.5; Prompt §6 | Must | Computed font check + screenshot audit |
| `REQ-BR-03` | Brand | Tagline `"Where Experience Continues."` and headline `"Your experience isn't done yet."` | PDF p.2, p.3, p.5 | Must | E2E copy assertion |
| `REQ-BR-04` | Brand | Wordmark meaning reflected in visual language: V (two paths converge), E (expertise), Y (you), R (reach), A (alliance). | PDF p.5 | Should | Chapter 0/2 visual review |
| `REQ-HM-01` | Intro & Hero | Animated intro where two paths converge into a V, followed by staggered E, Y, R, A reveal. | PDF p.3, p.5; Prompt Ch 0 | Must | Playwright transition capture |
| `REQ-HM-02` | Intro & Hero | Primary CTA (`"Claim your founding card"`) visible and clickable from the first second; intro never blocks interaction. | PDF p.1, p.3 | Must | E2E first-paint click test |
| `REQ-HM-03` | Intro & Hero | Play, Pause, and Skip controls for intro / scroll choreography. | PDF p.3; Prompt Ch 0 | Must | E2E control test |
| `REQ-HM-04` | Storytelling | Scroll-controlled scenes explaining experience meeting opportunity (Why join, Steps 1–3 from PDF p.5). | PDF p.3, p.5; Prompt Ch 2 | Must | Scroll capture across chapters |
| `REQ-HM-05` | Storytelling | Interactive audience selector for **Professionals**, **Students**, **Founders**, **Small businesses** updating copy, 3D scene emphasis, and registration role handoff. | Prompt Ch 3 | Must | E2E selection + URL param handoff |
| `REQ-HM-06` | Showcase | Interactive 3D Founding Member Card showcase labeled clearly as a **Sample Card** before registration, supporting variant switch, tilt, drag-rotate, flip, and controlled zoom. | Prompt Ch 4 | Must | Playwright screenshot + interaction |
| `REQ-RG-01` | Registration | Multi-step onboarding: one logical question group per step with V-shaped converging progress line and instant friendly validation. | PDF p.3; Prompt Ch 5 | Must | Unit schema + E2E step progression |
| `REQ-RG-02` | Registration | Collect **Full name** (required, printed on card). | PDF p.1 | Must | Zod + E2E |
| `REQ-RG-03` | Registration | Collect **Email** (required, unique — case-insensitive normalized, verified by OTP). | PDF p.1 | Must | Duplicate-email E2E |
| `REQ-RG-04` | Registration | Collect **Role** (`professional`, `student`, `founder`, `small_business`, required). | PDF p.1 | Must | Zod + E2E |
| `REQ-RG-05` | Registration | Collect **City** and **Country** (required, for launch planning; optional checkbox for showing city on card front). | PDF p.1; Prompt §11 | Must | Zod + E2E |
| `REQ-RG-06` | Registration | Collect **Skills offered or help needed**: selectable tags (min 1) **plus** one short contextual line (required). | PDF p.1 | Must | Zod + E2E |
| `REQ-RG-07` | Registration | Collect **Years of experience** range — **Professionals only** (hidden and omitted for other roles). | PDF p.2 | Must | Conditional rendering E2E |
| `REQ-RG-08` | Registration | Collect **Age group** (`under_18` or `18_plus`, required). | PDF p.2, p.4 | Must | Zod + E2E |
| `REQ-RG-09` | Registration | Optional **LinkedIn URL** — **hidden and stripped/rejected for `under_18`**. | PDF p.2, p.4 | Must | Under-18 E2E + Zod superRefine |
| `REQ-RG-10` | Registration | Optional **Phone number** — **hidden and stripped/rejected for `under_18`**. | PDF p.2, p.4 | Must | Under-18 E2E + Zod superRefine |
| `REQ-RG-11` | Registration | Separate **Privacy consent** (required, unchecked by default) and **Marketing updates consent** (optional, separate, unchecked by default). | PDF p.2 | Must | Default-unchecked E2E |
| `REQ-RG-12` | Registration | Explicitly do NOT collect government ID or bank details anywhere. | PDF p.2 | Must | Form audit |
| `REQ-RG-13` | Registration | Preserve form draft across step back/forward navigation; clear duplicate-email, validation, and offline error recovery. | Prompt §11 | Must | E2E back-nav + offline sim |
| `REQ-RG-14` | Registration | Optional referral code capture query param (`?ref=`) stored into synthetic `referrals` table. | PDF p.3, p.5 | Should | Unit repository test |
| `REQ-VF-01` | Verification | 6-digit numeric OTP entry with paste support, auto-advance, backspace/arrow keyboard nav, and accessible labels. | PDF p.1; Prompt Ch 6 | Must | E2E paste + keyboard test |
| `REQ-VF-02` | Verification | OTP expires in **10 minutes** (`600 s`); show countdown timer and expired state with resend flow. | PDF p.4 | Must | Unit clock test + UI state toggle |
| `REQ-VF-03` | Verification | Resend OTP button with cooldown countdown (`30 s` demo / `60 s` prod spec); max attempt lockout handling. | Prompt Ch 6; PDF p.4 | Must | E2E resend + wrong-code state |
| `REQ-VF-04` | Verification | Clearly labeled **Demo Verification Inbox / Code Preview** displaying exact email template copy so founders can verify offline without real email. | Prompt Ch 6, §14 | Must | Visual inspection + E2E |
| `REQ-VF-05` | Verification | Wrong-code error message, loading state, back navigation to edit email, and simulated bot-protection / rate-limit state. | PDF p.4; Prompt Ch 6 | Must | E2E error paths |
| `REQ-RV-01` | Card Reveal | 10-beat cinematic reveal upon successful verification: UI recedes → two paths draw V → camera closes in → card settles from angle → single gold sheen sweep → interactive float → actions appear. No confetti. | PDF p.3; Prompt Ch 7 | Must | Recorded animation review |
| `REQ-CD-01` | Membership Card | Card logical canvas specification: **`1012 × 638` px** (`1.5862:1` ISO/IEC 7810 ID-1 style rounded card). | PDF p.5; Prompt §12 | Must | Export dimension check |
| `REQ-CD-02` | Membership Card | **Front:** V logo, `"FOUNDING MEMBER"` label, member name, role, member number (`VYR-000001`), joining month (`MMM YYYY`), city (only if approved & not under-18 hidden). | PDF p.2, p.5; Prompt §12 | Must | Screenshot & export inspection |
| `REQ-CD-03` | Membership Card | **Back:** scannable QR code, `"Where Experience Continues."`, opaque verification URL, waitlist disclaimer. | PDF p.2; Prompt §12 | Must | QR decode unit test + visual |
| `REQ-CD-04` | Membership Card | Variants: **Professional** (Deep Teal `#1F4A5A` base + Gold `#C9A96B`/`#EBE0A0` details); **Student / Founder / Small Business** (Ivory `#F4EFE3` base + Teal `#1F4A5A` details). | PDF p.2 | Must | Side-by-side visual check |
| `REQ-CD-05` | Membership Card | Member number format `VYR-000001` (6-digit zero-padded), issued on verification. Demo records visibly flagged `DEMO` / synthetic notice in UI (not pretending to be live production counts). | PDF p.2; Prompt §12 | Must | Unit regex test |
| `REQ-CD-06` | Membership Card | Deterministic 2D Canvas PNG export (independent of WebGL screenshot): **`1080 × 1080`** (square) and **`1080 × 1920`** (story) — front & back or card-on-branded-canvas composition. | PDF p.2; Prompt §12 | Must | Exported PNG pixel check |
| `REQ-CD-07` | Membership Card | Share flow using Web Share API with copy-link fallback and crisp share status feedback. | PDF p.1; Prompt Ch 8 | Must | E2E copy/share check |
| `REQ-CD-08` | Membership Card | Interactive mouse/touch tilt, drag rotation, accessible Flip button (keyboard & SR friendly), controlled zoom. | PDF p.3; Prompt Ch 4 | Must | E2E flip + manual visual |
| `REQ-MC-01` | My Card | Private access flow simulation (mock emailed sign-in link on `/my-card` + direct post-verify session). | PDF p.3; Prompt §13 | Must | E2E navigation |
| `REQ-MC-02` | My Card | View card, download/share, inspect account details, **correct data**, **unsubscribe marketing**, and **delete my data** (triggering Deleted email preview + confirmation state). | PDF p.3, p.6; Prompt §13 | Must | E2E CRUD + delete flow |
| `REQ-PV-01` | Public Verify | `/verify/[token]` resolves opaque random token (crypto-random base64url, **never sequential member_no**). | PDF p.2; Prompt §13 | Must | Security unit test |
| `REQ-PV-02` | Public Verify | Shows **only** name (for `under_18`: **first name only**), role, member number, and status (`active` / `revoked`). Never exposes email, phone, LinkedIn, skills, or city. | PDF p.2, p.4 | Must | Unit serializer + E2E |
| `REQ-PV-03` | Public Verify | Explicit disclaimer: *"This card confirms waitlist membership, not verified professional credentials."* | PDF p.2; Prompt §13 | Must | E2E text assertion |
| `REQ-PV-04` | Public Verify | Clean states for **Valid**, **Revoked**, and **Invalid / Not Found** tokens. | PDF p.4; Prompt §13 | Must | E2E all 3 states |
| `REQ-PR-01` | Privacy & Legal | Plain-language Privacy Notice page (what is collected, why, retention, contact, draft banner pending legal review), India 13 May 2027 under-18 note, withdrawal/deletion controls. | PDF p.4; Prompt §13 | Must | Visual + E2E |
| `REQ-PR-02` | Under-18 Safety | Store `age_group` (`under_18` / `18_plus`), block phone & LinkedIn collection, first-name-only public verify, zero behavioral tracking/ads flag, future `parental_consent_status` field modeled (`not_required` / `pending_2027` / `verified`). | PDF p.1, p.4; Prompt §11 | Must | Unit + E2E under-18 journey |
| `REQ-AD-01` | Admin | Founder demo Admin Dashboard (clearly labeled synthetic data, no inflated traction charts) with Overview, Waitlist Table, Search, Role filter, Status filter, Member Detail Drawer, Consent status, Activity Log (`admin_log`). | PDF p.3; Prompt §13 | Must | E2E filter/search/detail |
| `REQ-AD-02` | Admin | Admin actions: **Revoke / Reinstate card** (updates verify page immediately), **Export CSV** (RFC 4180 escaped, formula-injection safe), **Reset Demo Data**, **Simulated 2FA gate preview**. | PDF p.3–4; Prompt §13 | Must | E2E revoke → verify check + CSV test |
| `REQ-EM-01` | Emails | Exact PDF email templates previewable in Demo Inbox: (1) `Your VEYRA code`, (2) `Your founding card is ready`, (3) `Your details are deleted`. | PDF p.6 | Must | Snapshot/copy check |
| `REQ-ST-01` | System States | Designed UI states for: loading, empty data, duplicate email, invalid OTP, expired OTP, revoked membership, invalid verification token, offline banner/recovery, unexpected error boundary, deleted confirmation. | PDF p.2, p.4; Prompt §13 | Must | Screenshot gallery + E2E |
| `REQ-DB-01` | Production Prep | Prepare SQL migrations (Supabase Postgres) with RLS enabled on all 6 tables (`members`, `cards`, `consents`, `referrals`, `events`, `admin_log`) plus `otp_challenges` & `age_group` fix, and server-side atomic member number sequence (`VYR-000001`). | PDF p.3–4; Prompt §14 | Must | SQL syntax & schema review |

---

## 3. Non-Functional Requirements

| ID | Area | Target / Constraint |
|---|---|---|
| `NFR-01` | Mobile Load Speed | Aim for `< 3.0 s` usable critical content on simulated mobile data (PDF p.3). Report actual measured Lighthouse / Playwright timings honestly. |
| `NFR-02` | Bundle & Asset Budgets | Initial compressed JS/CSS/critical payload target `< 500 KB` gzipped where practical; initial 3D asset load `< 1.5 MB` compressed; lazy-load HDRIs and secondary scenes when approaching chapters. |
| `NFR-03` | Frame Rate | Desktop target `60 FPS` on capable hardware; representative mid-range mobile target `>= 30 FPS`; adaptive DPR (`[1, 2]` desktop, `[1, 1.5]` mobile) and geometry fallback. |
| `NFR-04` | WebGL Resilience | Graceful WebGL context-loss handler + clean non-WebGL static/CSS SVG fallback so the entire waitlist, card export, and verify flows work without GPU support. |
| `NFR-05` | Accessibility | WCAG 2.1 AA contrast (`>= 4.5:1` body, `>= 3:1` large text/UI), semantic landmarks, full keyboard operation, visible gold focus ring, `prefers-reduced-motion` honored globally, `>= 44×44 px` touch targets. |
| `NFR-06` | Responsiveness | Zero horizontal overflow and intentional layouts tested at `360px`, `390px`, `430px`, `768px`, `1024px`, `1366px`, `1440px`, `1920px`. |
| `NFR-07` | Security | Zero secret/service-role keys in client bundle; crypto-random `qr_token` (`>= 128 bits` entropy); CSV export formula-injection sanitization; safe URL validation for optional LinkedIn (`https://` only); no `dangerouslySetInnerHTML` on user input. |
| `NFR-08` | Privacy | Zero external trackers/analytics cookies; local fonts via `next/font` (no runtime tracking calls); zero external 3D embeds; `localStorage` synthetic state isolated with one-click reset. |
| `NFR-09` | Code Quality | Strict TypeScript (`noEmit` clean), ESLint clean, Vitest unit tests, Playwright E2E + visual screenshot suite, production `next build` clean. |

---

## 4. Ambiguities & Conflicts Identified

All conflicts discovered between the PDF pages and prompt instructions are catalogued with proposed resolutions in [DECISIONS.md](file:///c:/Users/taras/Documents/Veyra/DECISIONS.md).
