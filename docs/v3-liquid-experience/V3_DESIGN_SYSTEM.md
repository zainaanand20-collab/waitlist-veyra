# VEYRA V3 — Design System & Colour Purity Rules

**Date:** 27 December 2026  
**Source of Truth:** Approved brand identity (`DEC-001`, `DEC-002`, `DEC-003`) — unchanged brand logo & fonts, **upgraded lighting/contrast purity & optical tokens**.

---

## 1. Locked Brand Palette + Anti-Mud Mixing Rules

| Token | Hex | Role | Strict Mixing Rule |
|---|---|---|---|
| **Ink Abyss** | `#071015` | Deep velvet outer vignette & footer basin | Always cool-biased (`B > R`), zero warmth. |
| **Primary Ink** | `#0E1A20` | Canvas background & light-mode primary text | Primary editorial base. |
| **Sapphire Teal** | `#133443` | Silk fold midtone & ambient shadow depth | **Replaces muddy teal-gold washes!** |
| **Deep Teal** | `#1F4A5A` | Brand structural teal, card pro edition, tinted glass base | Never mixed 50/50 diffusely with `#C9A96B`! |
| **Teal Rim** | `#3E839B` | Cool grazing rim light on sculptures & glass bezels | Keeps shadows jewel-crisp instead of brown/grey. |
| **Champagne Gold** | `#C9A96B` | Primary metallic V stroke, ribbon core, primary CTAs | **Reserved for crisp metallic solids & sharp speculars** (`<= 15%` viewport area). |
| **Pale Gold** | `#EBE0A0` | Secondary V stroke, top hairline specular glints, active accent labels | Sharp glints & typography accents only. |
| **Muted Gold** | `#9F834E` | Secondary accents on `#F4EFE3` Ivory (`>= 3.4:1` large display / `>= 4.5:1` use `#7A6032`) | On Ivory small text, darken to `#7A6032` for AA! |
| **Ivory** | `#F4EFE3` | Primary headline/body text on dark, Emerging card cardstock, Ch 4 paper clearing | Always luminous & clean (never dingy beige). |
| **Ivory Muted** | `#D3CDC0` | Supporting body text on dark (`>= 9.4:1` on `#0E1A20`) | Guaranteed legibility across all lighting states. |
| **Slate Muted** | `#A4B4BC` | Captions, metadata, footer links (`>= 6.6:1` on `#0E1A20`) | Replaces muddy warm grey captions. |
| **Ivory Ink Secondary** | `#21424E` | Body copy inside Ch 4 Ivory clearing (`>= 9.1:1` on `#F4EFE3`) | Crisp contrast over paper texture. |

### Colour-Mixing Law (Fixes V2 Olive Wash)
- **Allowed:** Deep Ink `#071015` ↔ Sapphire Teal `#133443` ↔ Teal Rim `#3E839B`.
- **Allowed:** Sharp Champagne Gold `#C9A96B` ↔ Pale Gold `#EBE0A0` ↔ Specular White `#FFFDF7` **only on metallic/emissive highlights & razor-thin arcs**.
- **FORBIDDEN:** Broad additive/diffuse blending of Gold `#C9A96B` into Teal `#1F4A5A` (produces olive-brown `(0.42, 0.38, 0.24)`!).
- **FORBIDDEN:** Linear RGB fade between `#0E1A20` and `#F4EFE3` (produces dirty slate-grey!). **Dark ↔ Ivory transitions strictly use a spatial curved *Pour Scroll* clip/wipe mask** with crisp gold hairline meniscus edge!

---

## 2. Typography Hierarchy (Fluid `clamp()` + Optical Rhythm)

| Role | Family | Desktop | Mobile (`390px`) | Line Height | Tracking | Weight |
|---|---|---|---|---|---|---|
| Wordmark (`EYRA`) | `Jost` | `18–26px` | `16–20px` | `1.0` | `+0.34em` | `300` |
| Hero Display (`H1`) | `Cormorant` | `clamp(3.6rem, 6.2vw, 6.4rem)` | `2.65–3.1rem` | `0.95` | `-0.024em` | `400` |
| Chapter Heading (`H2`) | `Cormorant` | `clamp(2.4rem, 4.4vw, 4.25rem)` | `2.05–2.35rem` | `1.02` | `-0.018em` | `400` |
| Subheading (`H3`) | `Cormorant` | `clamp(1.65rem, 2.4vw, 2.3rem)` | `1.45–1.65rem` | `1.14` | `-0.01em` | `400` |
| Editorial Body | `Manrope` | `16–17.5px` | `15.5–16px` | `1.64` | `0` | `400` |
| Nav / Eyebrows / Controls | `Manrope` | `11.5–12.5px` | `11.5–12px` | `1.2` | `+0.14–0.20em` | `600` |
| Forms / Tables / Privacy / Card Meta | `Inter` | `14–16px` | `16px` inputs | `1.5` | `0` | `400–500` |
| Member Numbers / Timers | `Inter` (`tabular-nums`) | `14–18px` | `14–16px` | `1.2` | `+0.06em` | `500` |

*Typographic Hygiene:* Max prose measure `56–64ch`, balanced `text-wrap: balance` on headings, curly apostrophes (`’`), British English house style (`judgement`, `behavioural`, `licences`, `artefacts`, `re-materialised`, `CV & Interviews`).

---

## 3. Spacing, Radii & Elevation Hierarchy (Breaking Uniform Boxiness)

| Surface Class | Radius | Border | Shadow / Depth |
|---|---|---|---|
| **Header Bar (scrolled capsule)** | `9999px` | `0.5px` directional top light `rgba(255,253,245,0.34)` | Crisp floating optical lift |
| **Segmented Selector / Docks** | `9999px` desktop / `24px` 2-row mobile | Subtle hairline inset + outer bevel | Medium optical depth |
| **Editorial Reading Zones (Ch 2, Ch 4)** | **Open (0 border, 0 box!)** | None | Pure negative space + feathered scrim |
| **Onboarding Vessel (`/join`, `/verify`)** | `32px` | Soft directional glass rim | Deep focused elevation |
| **Dialogs / Sheets** | `28px` | Crisp `0.5px` ivory-gold edge | High modal elevation + scrim |
| **Primary Inputs / Dropdowns** | `14px` | `1px` accessible calm ink border | Zero wobble / zero optical blur |
| **Admin Table / Privacy Paper** | `16px` / `24px` | Hairline structural dividers | Flat operational clarity |
