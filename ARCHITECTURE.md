# VEYRA — Technical Architecture

## 1. Verified Compatible Stack (Checked via `npm view`)

| Layer | Package | Pinned Version | Compatibility Verification |
|---|---|---|---|
| Framework | `next` | `15.5.31` | App Router, React 19 compatible, mature R3F/Playwright support |
| UI Runtime | `react`, `react-dom` | `19.2.9` | Matches R3F `>=19 <19.4`, Drei `^19`, Motion `^19`, Next 15.5 |
| Language | `typescript` | `5.x` (`strict: true`) | Clean strict typing |
| Styling | `tailwindcss` | `4.3.5` | CSS-first `@theme` tokens synced with `src/design/tokens.ts` |
| 3D Core | `three` | **`0.183.2`** | **Pinned below `0.188.0`!** Latest `0.188.0` breaks `postprocessing@6.39.6` (`< 0.188.0`) |
| R3F | `@react-three/fiber` | `9.8.2` | React 19.2 + Three 0.183 |
| R3F Helpers | `@react-three/drei` | `10.7.9` | R3F 9 + Three 0.183 |
| Postprocessing | `@react-three/postprocessing` + `postprocessing` | `3.2.2` + `6.39.6` | Selective bloom only (`luminanceThreshold: 1.05`, `mipmapBlur`) |
| Scroll & Timeline | `gsap` | `3.15.1` | ScrollTrigger + reveal timeline |
| UI Motion | `motion` | `15.0.3` | Accessible step transitions, drawers, shared element focus |
| Validation | `zod` | `4.6.7` | Shared client/server schemas (note Zod v4 syntax) |
| QR Code | `qrcode` | `1.5.4` | Offline ISO QR generation to Canvas/DataURL |
| Icons | `lucide-react` | `1.96.0` | Minimal 1.5px stroke architectural icons |
| Asset Optimization | `@gltf-transform/cli` | `4.5.1` (dev) | Deduplicate, weld, simplify & Meshopt-compress GLBs without Blender |
| Unit Tests | `vitest` | `5.1.2` | Domain, Zod, token, CSV, QR, repo tests |
| E2E / Visual QA | `@playwright/test` | `1.66.1` | Cross-viewport screenshots, flow E2E, recorded WebM transitions |
| Package Manager | `pnpm` | `12.9.1` (Node `26.4.0`) | Workspace lockfile integrity |

---

## 2. Directory Structure

```text
c:\Users\taras\Documents\Veyra\
├── assets-source/                 # Verified raw external sources (NOT served by Next.js)
│   ├── models/                    # quantum_knot.glb, torus_knot_free_download.glb
│   ├── hdri/                      # ferndale_studio_09_1k.hdr, studio_small_09_1k.hdr
│   └── textures/                  # Metal034_1K-JPG/, Metal048B_1K-JPG/
├── public/assets/                 # Optimized runtime assets (created in Phase 1)
│   ├── models/                    # quantum_knot_opt.glb, torus_knot_opt.glb
│   ├── hdri/                      # ferndale_studio_09_1k.hdr, studio_small_09_1k.hdr
│   └── textures/                  # metal048b_rough.webp, metal048b_norm.webp, metal034_rough.webp
├── scripts/
│   ├── optimize-assets.mjs        # @gltf-transform dedup/simplify/meshopt script
│   └── optimize-textures.py       # Pillow 512x512 WebP extractor for Metal034/048B
├── supabase/
│   └── migrations/
│       └── 0001_veyra_init.sql    # Production-ready schema + RLS + atomic VYR sequence
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Fonts (Cormorant, Manrope, Inter, Jost), DemoProvider, Persistent Scene shell
│   │   ├── globals.css            # Tailwind v4 @theme tokens, base rules, reduced-motion guard
│   │   ├── error.tsx              # Global error boundary (designed VEYRA state)
│   │   ├── not-found.tsx          # Custom 404
│   │   ├── page.tsx               # Chapters 0–4 + footer + credits
│   │   ├── join/page.tsx          # Chapter 5 multi-step registration
│   │   ├── verify-email/page.tsx  # Chapter 6 OTP verification + Demo Inbox drawer
│   │   ├── reveal/page.tsx        # Chapter 7–8 reveal & completion
│   │   ├── my-card/page.tsx       # Private card view, edit, unsubscribe, delete data
│   │   ├── verify/[token]/page.tsx# Public QR verification (valid / revoked / invalid)
│   │   ├── privacy/page.tsx       # Draft plain-language privacy notice + self-service triggers
│   │   └── admin/page.tsx         # Synthetic demo admin dashboard + CSV + revoke + log + 2FA preview
│   ├── design/
│   │   ├── tokens.ts              # Canonical single source of truth (colors, fonts, card geometry, copy)
│   │   └── brand-logo.tsx         # Exact SVG V + Jost EYRA wordmark component
│   ├── scene/
│   │   ├── scene-store.ts         # Non-React mutable state (chapter, progress, pointer, role, variant, reveal)
│   │   ├── gpu-tier.ts            # Hardware/mobile tier & reduced-motion detection
│   │   ├── VeyraCanvas.tsx        # Persistent R3F Canvas, ErrorBoundary, WebGL context-loss fallback
│   │   ├── SceneDirector.tsx      # Camera interpolation, lighting cross-fade, HDRI lazy loader
│   │   ├── materials.ts           # Shared PBR materials (Gold, Teal, Ivory, Metal048B maps)
│   │   ├── shaders/
│   │   │   ├── pathShader.ts      # GLSL converging luminous tube shader (draw progress, Fresnel ivory edge)
│   │   │   └── cardSheenShader.ts # Single diagonal metallic gold sheen sweep overlay shader
│   │   ├── objects/
│   │   │   ├── ConvergingPaths.tsx# Two CatmullRomCurve3 swept tubes + animated V formation
│   │   │   ├── VeyraEmblem3D.tsx  # Procedural beveled V extrusion
│   │   │   ├── KnotSculpture.tsx  # Instanced Quantum Knot (desktop) OR Torus Knot (mobile)
│   │   │   ├── FoundingCard3D.tsx # Precision 1012:638 rounded slab, front/back canvas maps, tilt/drag/flip
│   │   │   └── AmbientMotes.tsx   # Restrained low-opacity dust motes (<= 180 desktop / 70 mobile)
│   │   └── FallbackStage.tsx      # Crisp SVG/CSS fallback when WebGL unavailable or context lost
│   ├── components/
│   │   ├── layout/                # SiteHeader, SiteFooter, CreditsModal, OfflineBanner, DemoBanner
│   │   ├── home/                  # AwakeningOverlay, HeroSection, ConvergenceStory, AudienceSelector, CardShowcaseControls
│   │   ├── onboarding/            # VProgressLine, JoinWizard, StepPanels, OtpInput, DemoInboxDrawer
│   │   ├── card/                  # CardActions, ExportModal (1080x1080 / 1080x1920), CardPreview2D
│   │   ├── admin/                 # AdminOverview, MembersTable, MemberDetailDrawer, ActivityLog, Admin2FAGate
│   │   └── ui/                    # Button, Field, Chip, StatusBadge, Dialog, EmptyState, LoadingState
│   ├── lib/
│   │   ├── domain/
│   │   │   ├── types.ts           # Member, Card, Consent, Referral, AppEvent, AdminLog, PublicVerifyView
│   │   │   ├── schemas.ts         # Zod v4 schemas (adult, under-18 superRefine, role conditionals, OTP)
│   │   │   └── privacy.ts         # Under-18 sanitizer, public verify projector, CSV injection guard
│   │   ├── card/
│   │   │   ├── render-card.ts     # Shared deterministic 2D Canvas renderer (1012x638, 1080x1080, 1080x1920)
│   │   │   └── qr.ts              # Offline QR generator wrapping `qrcode`
│   │   ├── email/
│   │   │   ├── adapter.ts         # EmailService interface + MockEmailService + ResendEmailService stub
│   │   │   └── templates.ts       # Exact PDF templates (Code, Welcome, Deleted)
│   │   ├── repo/
│   │   │   ├── interface.ts       # VeyraRepository contract
│   │   │   ├── demo-repo.ts       # localStorage + seeded synthetic members/cards/consents/logs + reset
│   │   │   ├── seed-data.ts       # Realistic synthetic founder-demo dataset (clearly labeled DEMO)
│   │   │   └── supabase-repo.ts   # Production swap-in adapter outline (no live creds)
│   │   └── security/
│   │       └── tokens.ts          # CSPRNG qr_token (24 bytes base64url) + memberNo formatter
│   └── tests/
│       ├── unit/                  # Vitest specs (schemas, privacy, card export, QR, CSV, repo)
│       └── e2e/                   # Playwright specs (full journey, errors, responsive sweep, visual captures)
```

---

## 3. Repository & Service Abstraction

```ts
export interface VeyraRepository {
  joinWaitlist(input: JoinInput): Promise<JoinResult>;         // validates, blocks duplicates, creates pending member + 10m OTP + mock email
  resendOtp(email: string): Promise<ResendOtpResult>;          // enforces cooldown, regenerates 6-digit OTP
  verifyOtp(email: string, code: string): Promise<VerifyResult>; // checks expiry/attempts, assigns VYR-xxxxxx, generates opaque qr_token & card
  requestSignInLink(email: string): Promise<{ ok: true }>;     // mock emailed private card link
  getMemberBySession(memberId: string): Promise<MemberRecord | null>;
  getPublicVerify(qrToken: string): Promise<PublicVerifyResult>; // returns minimal safe fields or revoked/invalid
  updateMemberProfile(memberId: string, patch: MemberPatch): Promise<MemberRecord>;
  setMarketingConsent(memberId: string, granted: boolean): Promise<ConsentRecord[]>;
  deleteMemberData(memberId: string): Promise<{ deletedAt: string }>;
  // Admin demo operations
  listAdminMembers(query: AdminQuery): Promise<AdminMemberRow[]>;
  setCardRevoked(cardId: string, revoked: boolean, adminId: string): Promise<CardRecord>;
  listAdminLogs(): Promise<AdminLogRecord[]>;
  listDemoEmails(): Promise<DemoEmailMessage[]>;
  exportCsv(): Promise<string>;
  resetDemoData(): Promise<void>;
}
```

### Runtime Mode Selection
- `NEXT_PUBLIC_VEYRA_MODE=demo` (default in prototype): binds `DemoStorageRepository` + `MockEmailService`. All writes persist cleanly in browser `localStorage` under `veyra_demo_v1` with a subtle header/banner indicator (`Founder Prototype · Synthetic Demo Mode`) and **Reset Demo Data** action inside Admin & Demo Drawer.
- Production (`supabase`): swaps in `SupabaseRepository` + `ResendEmailService` behind Next.js Server Actions — **never exposing service-role keys to the client**.

---

## 4. Production Database Schema (`supabase/migrations/0001_veyra_init.sql`)

Includes all 6 PDF tables **plus** the missing `age_group` column (`DEC-007`), `otp_challenges`, RLS enabled on every table, and an atomic server-side sequence for `VYR-000001`:

- `public.member_no_seq` (`START 1 INCREMENT 1`) + helper `next_member_no()` → `'VYR-' || lpad(nextval(...)::text, 6, '0')` (called only on verified server transaction so unverified signups don't burn permanent numbers!).
- `public.members`: `id uuid PK`, `member_no text UNIQUE`, `name text NOT NULL`, `email text UNIQUE NOT NULL` (lowercased index), `phone text` (`CHECK` null when `age_group = 'under_18'`), `role text CHECK (professional|student|founder|small_business)`, `city text NOT NULL`, `country text NOT NULL`, `city_visible_on_card boolean NOT NULL DEFAULT false`, `skills_tags text[] NOT NULL`, `skills_note text NOT NULL`, `experience_range text` (`CHECK` required when `professional`, null otherwise), `linkedin_url text` (`CHECK` null when `age_group = 'under_18'`), `age_group text NOT NULL CHECK (under_18|18_plus)`, `parental_consent_status text NOT NULL DEFAULT 'not_required' CHECK (not_required|pending_2027|verified)`, `status text NOT NULL CHECK (pending|active|revoked|deleted)`, `created_at timestamptz`, `verified_at timestamptz`.
- `public.cards`: `id uuid PK`, `member_id uuid REFERENCES members(id) ON DELETE CASCADE`, `qr_token text UNIQUE NOT NULL` (`>= 32` chars base64url CSPRNG), `variant text CHECK (professional|emerging)`, `image_path text`, `issued_at timestamptz`, `revoked_at timestamptz`.
- `public.consents`: `id uuid PK`, `member_id uuid REFERENCES members(id) ON DELETE CASCADE`, `purpose text CHECK (privacy_notice|marketing_updates|parental_consent)`, `notice_version text NOT NULL`, `given_at timestamptz`, `withdrawn_at timestamptz`.
- `public.referrals`: `referrer_id uuid`, `referred_id uuid`, `created_at timestamptz`, composite PK.
- `public.events`: `id uuid PK`, `type text`, `member_id uuid NULL`, `source text`, `created_at timestamptz` (suppressed for `under_18` members).
- `public.admin_log`: `id uuid PK`, `admin_id uuid`, `action text`, `record_id uuid`, `at timestamptz`.
- `public.otp_challenges`: `id uuid PK`, `member_id uuid`, `code_hash text NOT NULL` (salted SHA-256 / Argon2id — never plaintext in prod), `expires_at timestamptz NOT NULL` (`+10 min`), `attempts int NOT NULL DEFAULT 0`, `consumed_at timestamptz`.
- **RLS Policy Summary:** `ENABLE ROW LEVEL SECURITY` on **all 7 tables**. Zero `anon` table read access. Members read/update/delete only their own `auth.uid()` row via signed magic-link session. Public QR verification executes solely through a `SECURITY DEFINER` RPC `verify_card_by_token(token text)` returning `{ display_name, role, member_no, status, disclaimer }` (enforcing first-name-only for `under_18`). Admin operations check `auth.jwt() ->> 'role' = 'veyra_admin'` AND `aal2` (2FA enforced!).

---

## 5. Persistent 3D Scene & Resource Lifecycle

- **Single Canvas Mount:** `VeyraCanvas` renders once in `src/app/layout.tsx` (dynamically imported `ssr: false`), keeping WebGL context alive smoothly across `/`, `/join`, `/verify-email`, `/reveal`, `/my-card`. Hidden/paused (`frameloop="demand"`) on `/admin` and `/privacy` to save battery and GPU.
- **Asset Disposal:** Every procedural `BufferGeometry`, `CanvasTexture`, and `ShaderMaterial` disposed cleanly on unmount or card member change.
- **Context Loss Recovery:** `webglcontextlost` listener calls `event.preventDefault()`, displays crisp `FallbackStage` SVG/CSS artwork seamlessly, and attempts clean restoration on `webglcontextrestored`.
- **Adaptive Quality (`gpu-tier.ts`):**
  - **High (Desktop, non-SwiftShader / capable GPU):** `quantum_knot_opt.glb` (1 mesh buffer instanced ×4), `dpr={[1, 2]}`, selective Bloom (`mipmapBlur`), 180 ambient motes, lazy `ferndale_studio_09_1k.hdr` / `studio_small_09_1k.hdr`.
  - **Low / Mobile (`< 768px` or `deviceMemory <= 4` or `hardwareConcurrency <= 4`):** `torus_knot_opt.glb`, `dpr={[1, 1.5]}`, bloom disabled, 70 ambient motes, procedural Lightformers + deferred HDRI.
  - **Reduced Motion / No WebGL:** `FallbackStage` static layered composition.

---

## 6. Security & Production Hardening Checkpoints
- **No secrets client-side:** `.env.example` documents `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `OTP_PEPPER` as server-only.
- **Duplicate Email Enumeration Protection (prod note):** Prototype clearly demonstrates duplicate-email UX as explicitly requested by PDF p.2 & p.4; production notes recommend uniform response + magic-link recovery once rate-limited.
- **Safe URLs & Exports:** LinkedIn validator allows `https://` `linkedin.com` hosts only; CSV export prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'` to prevent Excel formula injection.
- **Offline Simulation:** Global `OfflineBanner` reacts to real `navigator.onLine` events **plus** a discreet Demo State Switcher (accessible via footer `"Demo controls"`, hidden from hero!) so founders can demonstrate Offline, Expired OTP, Rate Limit, and Error Boundary states live during presentations.
