# VEYRA — Design System

## 1. Token Architecture & Single Source of Truth

All visual tokens live in a single canonical module (`src/design/tokens.ts`) imported by:
1. Tailwind CSS v4 `@theme` / CSS custom properties (`src/app/globals.css`)
2. Three.js PBR materials & GLSL shader uniforms (`src/scene/materials.ts`)
3. Deterministic 2D Canvas card renderer (`src/lib/card/render-card.ts`)
4. Email HTML templates (`src/lib/email/templates.ts`)

> **Pending Brand Conflict (`DEC-001` & `DEC-002`):**
> - **Gold:** Design System p.2 uses **`#C9A96B`**; Logo Sheet p.5 uses **`#C9A961`**. Defaulting to **`--color-gold-primary: #C9A96B`** and keeping `--color-gold-logo: #C9A961` aliased so founder approval flips one constant globally.
> - **Wordmark Font:** Logo Sheet p.5 specifies thin wide-tracked **Jost**; Design Brief p.2 specifies **Cormorant, Manrope, Inter**. Using **Jost** strictly inside the VEYRA SVG/HTML wordmark, **Cormorant** for editorial display headlines, **Manrope** for UI/navigation/card structure, and **Inter** for forms/data tables/functional copy.

---

## 2. Color Tokens

### Core Brand Palette
| Token | CSS Variable | Hex | RGB | Role |
|---|---|---|---|---|
| **Ink** | `--color-ink` | `#0E1A20` | `14, 26, 32` | Primary canvas, dark surfaces, card dark ink text |
| **Ink Abyss** | `--color-ink-abyss` | `#091116` | `9, 17, 22` | Edge vignette, footer depth, deep shadow ground |
| **Ink Surface** | `--color-ink-surface` | `#13232B` | `19, 35, 43` | Elevated panels, drawers, admin cards |
| **Ink Hairline** | `--color-ink-hairline` | `rgba(244, 239, 227, 0.12)` | — | Subtle architectural dividers on dark |
| **Teal** | `--color-teal` | `#1F4A5A` | `31, 74, 90` | Primary accent, Professional card substrate, Opportunity path |
| **Teal Deep** | `--color-teal-deep` | `#14333F` | `20, 51, 63` | Professional card gradient shadow edge / active hover |
| **Teal Rim** | `--color-teal-rim` | `#3B778C` | `59, 119, 140` | 3D grazing rim highlights, subtle active focus accents on dark |
| **Gold** | `--color-gold` | `#C9A96B` | `201, 169, 107` | Primary brand gold (Design System p.2), CTAs, Experience path |
| **Gold Logo (alias)** | `--color-gold-logo` | `#C9A961` | `201, 169, 97` | Logo Sheet p.5 stroke reference (controlled by `DEC-001`) |
| **Gold Light** | `--color-gold-light` | `#EBE0A0` | `235, 224, 160` | Secondary V stroke highlight, specular sheen peak |
| **Gold Muted** | `--color-gold-muted` | `#9F834E` | `159, 131, 78` | Inactive hairline borders, metallic bevel shadow |
| **Ivory** | `--color-ivory` | `#F4EFE3` | `244, 239, 227` | Primary text on Ink, Ivory card substrate, Privacy/light reading sheet |
| **Ivory Soft** | `--color-ivory-muted` | `#C8C2B4` | `200, 194, 180` | Secondary body copy on Ink |
| **Ivory Surface** | `--color-ivory-paper` | `#FAF7F0` | `250, 247, 240` | Paper reading cards (Privacy Notice / Verify sheet) |

### Semantic Status Tokens (Restrained, Brand-Harmonized)
| State | Foreground (Dark UI) | Surface Tint | Foreground (Light UI) |
|---|---|---|---|
| **Active / Valid / Success** | `#8EC5B6` | `rgba(31, 74, 90, 0.35)` | `#184E43` |
| **Pending / Warning / Demo** | `#EBE0A0` | `rgba(201, 169, 107, 0.16)` | `#6E5420` |
| **Error / Revoked / Invalid** | `#E08E79` | `rgba(176, 78, 56, 0.18)` | `#8F2F20` |
| **Offline / Info** | `#B7CCD4` | `rgba(59, 119, 140, 0.22)` | `#1F4A5A` |

### Verified WCAG 2.1 Contrast Ratios (Pre-Computed)
| Foreground | Background | Ratio | Grade | Permitted Use |
|---|---|---|---|---|
| Ivory `#F4EFE3` | Ink `#0E1A20` | **~15.5 : 1** | AAA | All text sizes |
| Ivory Muted `#C8C2B4` | Ink `#0E1A20` | **~10.0 : 1** | AAA | Body & secondary copy |
| Gold `#C9A96B` | Ink `#0E1A20` | **~7.5 : 1** | AAA | Display accents, links, buttons |
| Gold Light `#EBE0A0` | Ink `#0E1A20` | **~12.9 : 1** | AAA | Micro-labels, focus outlines |
| Ink `#0E1A20` | Gold `#C9A96B` | **~7.5 : 1** | AAA | Primary filled gold CTA button text |
| Gold `#C9A96B` | Teal `#1F4A5A` | **~4.2 : 1** | AA Large | Display/bold card details (`>= 18px` or graphical) |
| Gold Light `#EBE0A0` | Teal `#1F4A5A` | **~7.2 : 1** | AAA | Small text on Teal card (`member_no`, labels) |
| Ivory `#F4EFE3` | Teal `#1F4A5A` | **~8.6 : 1** | AAA | Cardholder name & body on Teal card |
| Teal `#1F4A5A` | Ivory `#F4EFE3` | **~8.6 : 1** | AAA | All text on Ivory card & Privacy sheet |
| Ink `#0E1A20` | Ivory `#F4EFE3` | **~15.5 : 1** | AAA | Cardholder name & body on Ivory card |
| Teal Deep `#14333F` | Ivory `#F4EFE3` | **~12.1 : 1** | AAA | Small metadata on Ivory card |

> **Critical Contrast Fix:** On the **Professional Teal card**, never render small body/label text in `#C9A96B` directly over `#1F4A5A` (~4.2:1 falls slightly short of 4.5:1 for small text); use **Ivory `#F4EFE3`** or **Gold Light `#EBE0A0`** (`7.2:1+`) for small text and reserve `#C9A96B` for logo strokes, hairline rules, and large embossed borders.

---

## 3. Typography System

Loaded via `next/font/google` (self-hosted at build time — zero runtime Google tracking calls, `display: 'swap'`).

| Role | Family | Weights | Tracking | Usage |
|---|---|---|---|---|
| **Wordmark only** | `Jost` | `300`, `400` | `+0.38em` | `EYRA` beside precision SVG `V` mark |
| **Editorial Display** | `Cormorant Garamond` / `Cormorant` | `400`, `500`, `600`, italic `400` | `-0.02em` to `-0.01em` | Hero headline, chapter titles, reveal message, member name on card |
| **Product UI** | `Manrope` | `400`, `500`, `600`, `700` | `0em` (labels `+0.14em` uppercase) | Nav, CTAs, audience selector, card role/labels, admin headings |
| **Functional / Forms** | `Inter` | `400`, `500`, `600` | `0em` (`tabular-nums` for codes/numbers) | Inputs, validation hints, OTP digits, privacy body, admin tables, `VYR-000001` |

*Note:* Check `next/font/google` export for `Cormorant` specifically (it exists as `Cormorant` in Google Fonts — exact match to PDF p.2 — with fallback `'Cormorant Garamond', Georgia, serif`).

### Fluid Type Scale (`clamp`)
| Token | Size | Line Height | Weight / Family |
|---|---|---|---|
| `display-hero` | `clamp(2.75rem, 6.2vw, 5.75rem)` | `0.98` | `400` Cormorant |
| `display-chapter` | `clamp(2.125rem, 4.4vw, 4rem)` | `1.04` | `400` Cormorant |
| `heading-lg` | `clamp(1.5rem, 2.4vw, 2.25rem)` | `1.15` | `500` Cormorant |
| `heading-md` | `clamp(1.125rem, 1.5vw, 1.375rem)` | `1.28` | `600` Manrope |
| `body-lg` | `clamp(1.0625rem, 1.25vw, 1.25rem)` | `1.58` | `400` Manrope |
| `body-md` | `1rem` (`16px` floor on inputs to prevent iOS zoom) | `1.6` | `400` Inter |
| `label-eyebrow` | `0.75rem` (`12px`) | `1.2` | `600` Manrope, uppercase, `+0.18em` |
| `mono-id` | `0.875rem` (`14px`) | `1.2` | `500` Inter `tabular-nums`, `+0.08em` |

---

## 4. Layout Grid & Spacing

- **8px base unit**, architectural spacing scale: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160`.
- **Container max-width:** `1360px` (`padding-inline: clamp(1.25rem, 4vw, 4rem)`).
- **Editorial reading width:** `62ch` max (Privacy Notice, chapter body copy).
- **Desktop Composition:** 12-column asymmetric grid (`gap-6`); copy anchored left/bottom-left or split cleanly opposite the 3D focal object so WebGL geometry never collides with headlines.
- **Mobile (`360–430px`):** Single-column stack; 3D hero focal shifted vertically into upper 44% viewport band with copy anchored calmly below over a gentle bottom ink scrim — zero text collision.
- **Touch targets:** Minimum `44 × 44px` on all interactive buttons, chips, OTP cells, nav links, and flip controls.
- **Safe Header:** Persistent minimal fixed top bar (`height: 68px`): VEYRA logo left, minimal anchors center-right on desktop, persistent `Claim your founding card` pill/button visible from frame 1 (compact `Join` label on `< 400px` if needed, `aria-label="Claim your founding card"`).

---

## 5. Signature Components

### Primary CTA (`Claim your founding card`)
- Solid `#C9A96B` background, `#0E1A20` text (`7.5:1`), `1px` crisp bevel highlight top edge, `rounded-full` or refined architectural `rounded-[2px]`? **Decision:** Refined architectural `rounded-[2px]` with subtle `1px` corner-chamfer feel matches VEYRA's timeless luxury-stationery identity better than generic SaaS pill buttons.
- Hover: smooth metallic highlight sweep + lift to `#EBE0A0` tint; Focus: `2px solid #EBE0A0`, `3px` offset.

### Secondary / Ghost Controls (`Play`, `Pause`, `Skip`, `Flip card`)
- `1px solid rgba(244, 239, 227, 0.24)`, transparent ink fill, `#F4EFE3` text. Hover shifts border to `#C9A96B`.

### Converging-V Progress Indicator (Onboarding)
- Custom minimal SVG horizontal rail where two hairline strokes (Gold left, Teal right) literally converge downward into a crisp V vertex as steps advance `1 → 5`. Accessible via `role="progressbar"` + `aria-valuenow`.

### OTP 6-Digit Input
- Six square/tall architectural cells (`min 46×56px` on `360px`, `56×68px` desktop), `Inter tabular-nums`, paste-aware across all 6 boxes, `aria-label="Digit N of 6"`, gold hairline bottom accent on active cell.

### Editorial Hairline Cards (Non-Bento)
- Separated by single-axis `1px` hairlines (`rgba(244, 239, 227, 0.12)`), generous padding, **zero nested box soup**, **zero neon drop shadows**.

---

## 6. Founding Membership Card Specification

Shared verbatim between the **3D Card Texture Canvas** and the **Deterministic PNG Export Renderer**:

- **Logical Card Face Size:** **`1012 × 638` px** (`aspect-ratio: 1012 / 638 ≈ 1.5862`, corner radius `38px` = `3.75%` of width, matches ISO/IEC 7810 ID-1 credit/metal card feel).
- **Variant A — `professional` (Deep Teal + Gold):**
  - Substrate: `#1F4A5A` with directional satin linear tone to `#12303B` + subtle diagonal brushed hairlines (`2.5%` opacity).
  - Border: `1.5px` inner inset frame at `28px` margin in `#C9A96B` (65% alpha) with chamfered inner corner ticks.
  - Foil Mark: VEYRA `V` stroke 1 `#C9A96B`, stroke 2 `#EBE0A0`, `EYRA` in `#F4EFE3`.
  - Text: Member name `#F4EFE3` (`Cormorant 500`, auto-fit `44–56px` with graceful 2-line wrap / scale floor), Role + `FOUNDING MEMBER` `#EBE0A0`, Member No. `VYR-000001` `#F4EFE3` `tabular-nums`, Joining Month + City (when opted in & adult) `#C8C2B4`.
- **Variant B — `emerging` (Student, Founder, Small Business — Ivory + Teal):**
  - Substrate: `#F4EFE3` warm cotton-rag cardstock tone gradient to `#EAE3D2` + faint paper grain (`2%` opacity).
  - Border: `1.5px` inner inset frame at `28px` margin in `#1F4A5A` (45% alpha) with subtle gold corner accent dots (`#C9A96B` / `#9F834E`).
  - Mark: `V` in `#1F4A5A` & `#C9A96B`, `EYRA` in `#0E1A20`.
  - Text: Member name `#0E1A20` (`Cormorant 500`), Role + `FOUNDING MEMBER` `#1F4A5A`, Member No. `#0E1A20`, Joining Month + City `#14333F`.
- **Back Face (Both Variants):**
  - High-contrast scannable QR code (`240×240` px minimum inside clean ivory quiet zone even on Teal variant, Error Correction `M`, pointing to `<origin>/verify/<opaque_token>`).
  - Centered tagline: `"Where Experience Continues."`
  - Short readable verification host/path + subtle `"Waitlist membership · Not credential verification"` line + `DEMO` corner mark when rendered in demo mode.
- **Export Compositions (Deterministic 2D Canvas):**
  - `1080 × 1080` Square PNG: Deep Ink `#0E1A20` studio canvas, subtle geometric converging V hairline background, crisp `920×580` card centered with soft ambient contact shadow + side indicator / QR mini footer, or toggleable **Front / Back / Both Stacked** export! Default export shows clean **Front** (with optional **Back / Dual Sheet** selector for sharing QR too!).
  - `1080 × 1920` Story PNG: Vertical mobile-story poster (`9:16`), VEYRA wordmark top, centered full-width card (`960×605`), subtle back-QR inset + `"Where Experience Continues."` + `"Waitlist founding membership"` footer so users share a complete editorial poster to Instagram/LinkedIn Stories.
  - Raw Card PNG (`1012 × 638` exact front & back) also optionally available inside **My Card → Advanced**.

---

## 7. Elevation, Motion Tokens & Breakpoints

- **Easing curves:**
  - `--ease-architectural`: `cubic-bezier(0.22, 1, 0.36, 1)` (primary settle)
  - `--ease-convergence`: `cubic-bezier(0.16, 1, 0.3, 1)` (camera / V path arrival)
  - `--ease-exit`: `cubic-bezier(0.64, 0, 0.78, 0)` (gentle recede)
- **Durations:** micro `160ms`, UI switch `280ms`, modal/drawer `380ms`, reveal beat `650–1200ms`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` freezes continuous path drift, snaps ScrollTrigger reveals to resting opacity `1`, disables camera swoops, and switches card reveal to a calm `300ms` cross-fade.
- **Breakpoints:** `360` (compact mobile), `390` (standard mobile), `430` (large mobile), `768` (tablet portrait), `1024` (tablet landscape), `1366` (laptop), `1440` (desktop), `1920` (wide).
