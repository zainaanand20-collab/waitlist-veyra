# VEYRA V3 — Reference Analysis & Research Ledger

**Date:** 27 December 2026  
**Honesty Rule:** Only files actually located and inspected, and MCP calls actually executed, are cited below. Zero contents are fabricated for unavailable files.

---

## 1. Requested Source-of-Truth Files Availability Audit

Searched across `C:\Users\taras\Downloads` (recursively to depth 2), `C:\Users\taras\Desktop`, `C:\Users\taras\Videos`, `C:\Users\taras\Documents\Veyra`, and `.user_uploaded/`.

| File Requested | Status | Location / Action |
|---|---|---|
| `VEYRA waitlist and membership card build brief.pdf` | **AVAILABLE & READ (All 6 pp.)** | `C:\Users\taras\Downloads\` & `.user_uploaded/media_1798310672746_2c88ccf7.pdf` (`49,258 B`). Primary product, brand, copy, privacy, card & email spec. |
| `VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` | **AVAILABLE** | `C:\Users\taras\Downloads\VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip` (`203,140,198 B`, 159 files). Matches live `qa-captures/v2/` inspected on disk. |
| `44586.mp4` | **NOT FOUND / UNAVAILABLE** | Absent from Downloads (all `.mp4` files listed: StarX promos, WhatsApp videos, business OS clips), Desktop, Videos, Veyra, and `.user_uploaded`. **Cannot watch or infer contents.** Owner may attach it when approving V3 so choreography can be calibrated against exact frames. |
| `10 Website Effects AI Won't Add Unless You Ask - All 10 Prompts.pdf` | **NOT FOUND / UNAVAILABLE** | Absent from all searched directories (no PDF matching Effects/Prompts exists). **Zero contents fabricated.** Effect selection below relies strictly on the V3 prompt's explicit list (§11). |
| *Quality Benchmark Context:* `STARX_LIQUID_DESIGN_BLUEPRINT_VNEXT.md` | **LOCATED & SKIMMED (pp. 1–160 lines)** | `C:\Users\taras\Downloads\STARX_LIQUID_DESIGN_BLUEPRINT_VNEXT.md` — used **only** to calibrate optical-engineering rigour & the 3-layer model (*Environment / Content / Interaction*) — **zero visual layouts, colours, or StarX branding copied into VEYRA**. |

---

## 2. Live UI Discovery & 21st.dev Research (Executed 27 Dec 2026)

*(Note: 21st.dev reported 0 free code unlocks remaining today; previously unlocked `40333` and `649` remain integrated in V2. All new picks below are inspected for visual/architectural/motion principles only — zero proprietary code copied.)*

### 2.1 `21st.dev` References Evaluated

| Reference | URL | What Makes It Effective | Perf Implication | V3 Adaptation Strategy | Licence / Attribution |
|---|---|---|---|---|---|
| **Liquid Glass** (id `40333`, `@manuarora700` — unlocked in V2) | https://21st.dev/@manuarora700/components/liquid-glass | Snell's-law squircle-dome displacement normal map concept | CPU PNG regen per container caused V2's `1.8s–4.8s` stalls! | **Replace runtime CPU loop** with **one pre-baked static `128×128` normal-map sprite** + single-pass displacement strictly on small pills (never giant multi-pass bars). | Previously unlocked pattern; refactored completely. |
| **Magnetic** (id `649`, `@ibelick` — unlocked in V2) | https://21st.dev/@ibelick/components/magnetic | Fixed hit-box + spring-damped internal pull (`useMotionValue`/`useSpring`) | Near-zero (`transform`-only GPU) | Retain on primary `"Claim your founding card"` CTAs (`maxPull: 6px`), disabled on touch & reduced motion. | MIT / Motion Primitives pattern. |
| **Liquid Glass Navbar** (id `43059`, `@gughigug`) | https://21st.dev/@gughigug/components/liquid-glass-navbar | Crisp pale optical specular pill gliding cleanly along links — reads like machined crystal, zero muddy darkness | Lightweight SVG/CSS transition if single pill | **Principle adapted** for V3's sliding glass hover/active indicator inside our floating header capsule (`#EBE0A0` / `#F4EFE3` rim light). | Visual reference only. |
| **Liquid Glass Navbar** (id `48638`, `@deliverwebsite`) | https://21st.dev/@deliverwebsite/components/liquid-glass-navbar | Smaller optical lens rides *beneath* hovered link inside a lit-rim capsule | Transform-only `layoutId` spring | **Principle adapted** for Ch 3 audience selector & header hover lens — zero per-link `backdrop-filter` stacking! | Visual reference only. |
| **Morphing Scroll Navbar** (id `27428`, `@laziekiki`) | https://21st.dev/@laziekiki/components/morphing-scroll-navbar | Full-width airy header at `scrollY=0` morphs seamlessly into compact floating capsule on scroll | Zero extra paint layers | **Solves V2 header overlap!** At hero top, nav floats invisibly with full breathing room; compresses cleanly to `52px` pill once scrolled. | Visual reference only. |
| **Floating Glassmorphic Navbar** (id `45733`, `@themeocean`) | https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator | Continuous active-section pill tracking scrolled chapter | `IntersectionObserver` — zero scroll jank | Adapt section-tracking indicator across `Vision`, `People`, `Journey`, `Card`. | Visual reference only. |
| **Glide Pill Tabs** (id `49668`, `@henriquegpb`) | https://21st.dev/@henriquegpb/components/microkit-glide-pill-tabs | Dual indicator: crisp active pill + softer ghost hover highlight | `transform`-only | Adapt for Ch 3 `Professionals / Students / Founders / Small Businesses` selector. | Visual reference only. |
| **Card Tilt Depth** (id `39018`, `@1haim`) | https://21st.dev/@1haim/components/card-tilt-depth | Crisp extruded edge thickness & calm studio shadow on light/ivory physical pass | Three.js `ExtrudeGeometry` already efficient | Reinforce beveled edge thickness catch-light + clean matte ivory cardstock shadow in `FoundingCard3D`. | Visual reference only. |
| **Prism Glass Strands** (shader, `@moonshot`) | https://21st.dev/community/shaders/prism-glass-strands-9bc086d4-170f-4bed-95b2-0725a10c40f4 | **Conceptual hero breakthrough:** two smooth crossing streams enclosed/accented by crisp curved glass arcs | Medium if fake-Fresnel curved ribbons (zero double-render FBO!) | **Strip pink/purple completely**; adapt concept into V3's **two sculpted champagne-gold streams** framed symmetrically by clear curved **optical flank arcs** around (NOT over!) the VEYRA V! | Visual concept only — authored fresh in VEYRA palette. |
| **MetallicBusinessCard** (id `8723`, `@rahil1202`) | https://21st.dev/@rahil1202/components/metallic-business-card | Shows *what to avoid*: harsh radial starburst sheen looks synthetic | — | Reject radial starburst; keep wide softbox diagonal brushed sheen. | Anti-pattern noted. |

### 2.2 `uidiscovery` Motion & Dark Architectural References

| Reference | URL | Observation & V3 Adaptation |
|---|---|---|
| **Foster + Partners** | https://uidiscovery.com/sites/foster-partners | **Architectural restraint:** generous full-bleed negative space, razor-quiet typography, crisp contrast with zero card clutter. Guides V3's Ch 2 & Ch 4 open editorial staging. |
| **Olson Kundig** | https://uidiscovery.com/sites/olson-kundig | **Material honesty:** warm craftsmanship meets dark architectural planes — confirms pairing matte ivory, brushed metal, and abyssal ink without decorative badges or gradients. |
| **Obsidian — Hero** | https://uidiscovery.com/motionsites/obsidian | Single unmistakable hero sculpture owning the composition inside quiet dark depth (validates dropping V2's 3-object pileup!). |
| **Xibalba: Jade Cenote Descent** | https://uidiscovery.com/motionsites/xibalba | Continuous camera descent guiding storytelling chapters as one cohesive physical world. |
| **Perigee: Black Hole Scroll** | https://uidiscovery.com/motionsites/perigee | Scroll-scrubbed orbital focal shift keeping dark void clean around white serif copy. |
| **Vision (Avatr)** | https://uidiscovery.com/sites/vision | Luxury pacing benchmark — **explicitly reject** mandatory preloader gates (VEYRA keeps Frame-0 CTA visible immediately). |

---

## 3. V3 Effects Selection Matrix (Strict Narrative Purpose Rule)

| Effect | Role | V3 Location & Engineering Rule |
|---|---|---|
| **Liquid Glass** | **PRIMARY** | Pre-baked SDF optical pill header, dual-layer Ch 3 selector, floating Reveal dock, curved `/join` & `/verify` shells, flanking hero optical prism arcs. **Zero distortion on text.** |
| **Silk Page** | **PRIMARY** | Pure **cool ink-blue → sapphire-teal** domain-warped satin fabric backdrop with real specular ridges & subtle depth parallax (**zero additive yellow fog mixing into olive!**). |
| **Pour Scroll** | **PRIMARY** | Sweeping **curved liquid meniscus boundary** linking Dark Chapters → `#F4EFE3` Ivory Clearing (Ch 4) → Dark Card Studio (Ch 5) — **zero grey-brown mid-dissolve**, **zero ice cubes**. |
| **Pond Ripple** | **PRIMARY** | Subtle analytical damped ripple strictly at meaningful clicks/taps & the Ch 8 Reveal vertex-lock beat (`uRipples[4]`). |
| **Sunset Scroll** | Supporting | Controlled lighting temperature shift (cool sapphire shadow → warm rim glow → studio softbox ivory → deep slate studio) strictly protecting palette purity! |
| **Flashlight Mode** | Supporting | Soft off-axis grazing `PointLight` sweeping across brushed metal card bevels & emblem edges on pointer move / touch drag. |
| **Book Flip** | Supporting | Crisp **rigid-body** front ↔ QR back rotation on `FoundingCard3D` with spring damping & shadow expansion (zero paper curl). |
| **Magnetic Buttons** | Supporting | Primary gold CTAs only (`maxPull: 6px`, fixed outer hit box, off on touch/reduced motion). |
| **Text Reveal / Spring Morph** | Supporting | Restrained line-clip editorial entrance once per chapter + spring `layoutId` pills (zero scramble/glitch!). |
| **Excluded** | — | `Glass Shatter`, `Follow Text (eyes)`, `Scramble Text`, `Photo Trail` (no real member photos), harsh RGB rainbow dispersion, starburst metallic sheen, mandatory loading gates. |
