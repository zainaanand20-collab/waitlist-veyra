# VEYRA — Decisions, Conflicts & Open Questions Ledger

**Status:** Planning Gate — awaiting owner approval on `DEC-001` through `DEC-012`.

---

## 1. Documented Conflicts Between PDF & Prompt

| ID | Topic | Source A | Source B | Proposed Default (Prototype) | Status |
|---|---|---|---|---|---|
| `DEC-001` | **Primary Gold Hex** | PDF p.2 Design System: `#C9A96B` | PDF p.5 Logo Sheet: `#C9A961` | Use **`#C9A96B`** as `--color-gold` globally; alias `--color-gold-logo` to `#C9A961` inside `src/design/tokens.ts` for one-line global switch after founder sign-off. | Pending Owner |
| `DEC-002` | **Website Font vs Logo Font** | PDF p.2 Design Brief: `Cormorant, Manrope, Inter` | PDF p.5 Logo Sheet: thin wide-spaced `Jost` | Use **`Jost`** strictly for the `VEYRA` wordmark; **`Cormorant`** for editorial headings; **`Manrope`** for product UI; **`Inter`** for form fields/data tables. | Pending Owner |
| `DEC-003` | **Intro Two-Path Colors** | PDF p.5 table: *"Two gold paths draw the V"* | Prompt Ch 0: warm gold (experience) + deep teal w/ ivory highlights (opportunity) | Follow **Prompt Ch 0** — dual colors (Gold `#C9A96B`/`#EBE0A0` + Deep Teal `#1F4A5A` with Ivory `#F4EFE3` Fresnel rim) communicate convergence of two distinct sides far more clearly. | Proposed Default |
| `DEC-004` | **Card Front Field Set** | PDF p.2: V logo, name, role, `VYR-000001`, joining month | PDF p.5: logo, name, role, city, `"Founding member"`, member number | Include **all** harmonized cleanly: VEYRA logo, `"FOUNDING MEMBER"` label, name, role, `VYR-000001`, joining month, and **city (only when opted in & hidden by default for under-18)**. | Proposed Default |
| `DEC-005` | **CTA Wording Across Pages** | PDF p.1: *"Join the waitlist"* | PDF p.3 & p.5: *"Claim your founding card"* (hero), *"Get my card"* (form submit) | Hero & header: **`Claim your founding card`** (compact `Join` only if `< 390px` header tight, preserving aria-label); Form intro: `Join the waitlist.`; Form submit: **`Get my card`**. | Proposed Default |
| `DEC-006` | **Tagline Capitalization** | PDF p.2 & Prompt: `"Where Experience Continues."` | PDF p.5 table: `"Where experience continues."` | Standardize on Title Case **`Where Experience Continues.`** on wordmark lockups, card back, and metadata. | Proposed Default |
| `DEC-007` | **Missing `age_group` in PDF DB Schema** | PDF p.2 & p.4: *"Save age_group (under 18 or 18+)"* | PDF p.3 `members` columns omit `age_group` | Add **`age_group text NOT NULL CHECK (age_group IN ('under_18', '18_plus'))`**, **`city_visible_on_card boolean`**, **`skills_tags text[]`**, **`skills_note text`**, and **`parental_consent_status`** in our schema & SQL migration. | Resolved in Spec |
| `DEC-008` | **Analytics vs Under-18 No-Tracking** | PDF p.4 launch checklist: track visits, form starts, joins, shares | PDF p.4 safety: *"No targeted ads or behaviour tracking for them"* | **Prototype:** zero external trackers. **Architecture:** log only non-PII server-side aggregate event counters (`events` table) with zero ad/profiling identifiers and automatically suppress client/behavioral event tracking whenever `age_group = 'under_18'`. | Resolved in Spec |
| `DEC-009` | **Public Verify Page Fields** | PDF p.2: shows *"name, role, number and status"* | PDF p.4: under-18s show **first name only**; Prompt §11: limit public info | Public verify serializer strips email, phone, LinkedIn, skills, city, joining month. Returns `{ displayName, role, memberNo, status, isWaitlistDisclaimer: true }` where `displayName` is `firstName` only if `under_18`. | Resolved in Spec |
| `DEC-010` | **Primary vs Lightweight 3D Sculpture** | Prompt §7: Asset A (`quantum_knot.glb`, 193K tris) | Prompt §7: Asset B (`torus_knot`, 6.1K tris); *"Do not use both just to fill"* | **Never show both together.** Deduplicate `quantum_knot.glb` (4 identical meshes → 1 mesh + simplify + Meshopt `<= 220 KB`) for desktop/capable tier; serve `torus_knot_opt.glb` (`<= 95 KB`) automatically on mobile/low-GPU tier. | Proposed Default |
| `DEC-011` | **HDRI Resolution (4K EXR vs 1K HDR)** | Downloads folder has 82 MB + 18.5 MB 4K EXRs | Prompt §7 & §17: *"Select 1K or 2K HDR"* & `< 3s` mobile target | Use downloaded **1K `.hdr`** files (`1.19 MiB` / `1.13 MiB` gzip) deferred post-first-paint; keep 4K EXRs archived offline in Downloads. Test mobile downscale to 512px if profiling demands. | Proposed Default |
| `DEC-012` | **Missing `veyra_waitlist.html`** | PDF p.6 references `veyra_waitlist.html` | File absent from workspace & Downloads | Documented honestly; build clean greenfield prototype adhering strictly to PDF + prompt. | Resolved |

---

## 2. Founder Decisions Still Open (From PDF p.5 "Decisions for Zaina")

These cannot be decided by engineering and are surfaced cleanly as configurable constants + clearly labeled placeholders in the prototype:

| ID | Question from PDF p.5 | Prototype Placeholder Handling |
|---|---|---|
| `ZAINA-01` | Who adds verifiable parental consent before **13 May 2027**? | Modeled `parental_consent_status` enum (`not_required`, `pending_2027`, `verified`) in schema & Admin filter badge; no blocking parent step today. |
| `ZAINA-02` | What do founding members get? | **No invented promises.** Copy uses *"early access updates when VEYRA opens"* and *"placeholder benefits pending founder confirmation"*. |
| `ZAINA-03` | Launch city or all of India? | Form accepts any City & Country cleanly (global/India ready) for launch planning. |
| `ZAINA-04` | Should referrals move people up the list? | `referrals` table and `?ref=` capture wired in architecture & mock repo; **no public queue-position promise** shown yet. |
| `ZAINA-05` | Which domain and sender email? | Configurable `NEXT_PUBLIC_APP_ORIGIN` (`https://veyra.example` placeholder in mock QR/links) and `EMAIL_FROM` (`hello@veyra.example` placeholder). |
| `ZAINA-06` | Confirm `#C9A96B` vs `#C9A961` and `Jost` wordmark vs `Cormorant/Manrope/Inter`. | Centralized tokens ready for instant update. |
| `ZAINA-07` | Legal counsel review of Privacy Notice (India DPDP rules, under-18 rules, international jurisdictions). | Visible `DRAFT — PENDING FOUNDER & LEGAL REVIEW` banner on `/privacy`. |

---

## 3. Technical Architecture Decisions

| ID | Decision | Rationale |
|---|---|---|
| `TECH-01` | **Deterministic 2D Canvas PNG export (not WebGL screenshot)** | Guarantees exact `1080×1080` and `1080×1920` resolution, razor-sharp typography, crisp QR codes, zero WebGL aliasing/CORS issues, and identical layout across all GPUs. Shared token definitions drive both 3D card face textures and PNG export. |
| `TECH-02` | **Local Repository/Service Adapter Pattern** | `VeyraRepository` interface implemented by `DemoStorageRepository` (`localStorage` + pre-seeded synthetic records, zero external creds) with stubbed `SupabaseRepository` & `ResendEmailAdapter` ready for production swap. |
| `TECH-03` | **`@gltf-transform/cli` + Meshopt (no Blender)** | Blender is absent locally; `@gltf-transform/cli` cleanly deduplicates `quantum_knot.glb`'s identical buffers, simplifies triangles, and applies Meshopt compression reproducibly via npm script. |
| `TECH-04` | **Non-React mutable `sceneStore.ts` for Scroll/Pointer → R3F** | Avoids 60 FPS React state churn during GSAP ScrollTrigger scrubbing and pointer movement. |
| `TECH-05` | **Strict `qrcode` library rendering to Canvas/DataURL** | Generates ISO-compliant scannable QR codes offline (no external QR image API calls). |
| `TECH-06` | **Opaque CSPRNG `qr_token` (24-byte base64url = 192 bits)** | Prevents enumeration of sequential `VYR-000001` member numbers on `/verify/[token]`. |
