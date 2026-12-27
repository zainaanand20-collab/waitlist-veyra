# VEYRA V2 — Scroll Choreography & Sunset Scroll Map

**Core Principle:** **Native scrolling only.** Zero scroll hijacking, zero mandatory snap-locks, zero empty scroll deserts, zero forced pinning traps. Every scroll interval reveals meaningful copy or continuous spatial evolution — 100% reversible when scrolling upward and resilient to rapid scrollbar jumps.

---

## 1. Global Scroll Spine (`sceneStore.pageScroll` `0.00 → 1.00`)

Single `ScrollTrigger.create({ start: 0, end: "max", scrub: 0.65 })` writes normalized `pageScroll` + smoothed `scrollVelocity` into `sceneStore`. Zero React re-renders on scroll ticks.

| Scroll Band (`pageScroll`) | Chapter | Background (`Sunset Scroll`) | `Pour Scroll` Liquid Gold/Teal State | Camera Pos / Look Target | Dominant Effects (Max 2) |
|---|---|---|---|---|---|
| `0.00` (t `0–3.2s`) | **Ch 0 — Awakening** | Deep Ink `#0E1A20` (`#091116` rim) | Dual streams emerge from top-left/top-right corners, flow organically into precision V | `[0, 0.28→0.12, 8.2→6.8]` → `[0, 0.12, 0]` | `LG-05` Liquid Gold + `Silk Page` |
| `0.00 – 0.16` | **Ch 1 — Identity (Hero)** | Ink `#0E1A20` → subtle Teal bloom `#122A34` | Formed V anchors hero right (desktop) / upper clear band (mobile); streams open outward softly | `[0.55, 0.14, 6.6]` → `[0.32, 0.05, 0]` | `LG-01` Optical Lens + `Silk Page` (+ subtle `MagneticButton` on CTA) |
| `0.16 – 0.38` | **Ch 2 — Experience Continues** | Ink → **Deep Teal `#193C4A`** wash | **Pour Scroll active:** twin gold & teal streams separate horizontally around `"Experience"` vs `"Opportunity"`, then pour back into a single vertical axis feeding the V-E-Y-R-A mark | Gentle curved pan `x: sin(p*π)*0.75`, `z: 7.4→6.5` | `Pour Scroll` + `Sunset Scroll` |
| `0.38 – 0.56` | **Ch 3 — Different Journeys** | Deep Teal `#1F4A5A` modulated by selected role (`#C9A96B` Pros / `#DDE6E2` Students / `#EBE0A0` Founders / `#3B778C` Small Biz) | Liquid ribbon bends gently toward the highlighted Orbital Compass node | Subtle yaw shift per role (`±0.42` rad), `y: 0.52`, `z: 7.2` | `LG-02` Morphing Selector + `Sunset Scroll` |
| `0.56 – 0.72` | **Ch 4 — Journey to Membership** | **Teal → Champagne Gold horizon wash → luminous Ivory clearing `#F0E9DA`** (adaptive nav smoothly shifts `LG-02 dark` → `LG-03 ivory`!) | Pour Scroll draws an unbroken liquid-gold river threading diagonally through PDF Steps `01 → 02 → 03` (zero 3 identical boxes!) | Rising aerial sweep `y: 0.55→0.15`, `z: 7.5→7.8` | `Pour Scroll` + `Sunset Scroll` |
| `0.72 – 0.88` | **Ch 5 — Founding Card Studio** | **Ivory → Controlled Deep Teal/Ink Studio** (neutral slate brightness tuned for crisp Ivory card!) | Liquid streams gracefully part to frame the studio infinity cyclorama; zero crossing behind card | Centered studio framing `[0, 0.16, 6.0 - zoom*0.65]` | `Book Flip` (rigid card) + `Flashlight Mode` |
| `0.88 – 0.96` | **Ch 6 — Claim Your Founding Card** | Deep Ink-Teal lit warmly from centre by Champagne Gold | Currents pour smoothly back toward the central CTA axis, inviting action | Pull back gently `z: 6.4→7.6`, calm tilt | `Pour Scroll` + `MagneticButton` |
| `0.96 – 1.00` | **Ch 7 — Closing Identity** | Calm settling Ink `#0E1A20` → `#091116` basin | Slow horizontal silk current glides serenely behind practical footer links | Static quiet settle | Ambient `Silk Page` fade |

---

## 2. Smooth `Sunset Scroll` Colour & Lighting Interpolation

Every frame computes blended environment tokens from `pageScroll` using `THREE.Color.lerpColors` (no CSS hard background cuts!):

| Keyframe (`pageScroll`) | Canvas Background / Fog | Key Light Colour / Intensity | Rim Light Colour / Intensity | Nav `data-surface` |
|---|---|---|---|---|
| `0.00` (Awakening) | `#0E1A20` | `#FFF2D8` (`1.20`) | `#568FA3` (`0.72`) | `"dark"` |
| `0.26` (Ch 2 Teal) | `#132E39` | `#FFE8B8` (`1.30`) | `#8EC5D6` (`0.95`) | `"dark"` |
| `0.48` (Ch 3 Compass) | `#163846` | `#FFF4DB` (`1.45` — lifts disc shadows!) | `#DCE8EC` (`1.05`) | `"dark"` |
| `0.62` (Ch 4 Gold→Ivory peak) | `#E8DFCB` *(DOM veil `#F0E9DA` blends smoothly via opacity `smoothstep(0.56,0.61) * (1-smoothstep(0.68,0.73))`)* | `#FFF8E8` (`1.55`) | `#1F4A5A` (`0.65`) | **`"ivory"`** |
| `0.78` (Ch 5 Studio — Teal card) | `#10222A` | `#FFF1D4` (`1.35`) | `#7AB3C7` (`0.92`) | `"dark"` |
| `0.78` (Ch 5 Studio — Ivory card) | `#152B35` | `#FFFFFF` (`1.65`, neutral **Studio Small 09** `intensity: 0.78`) | `#EBE0A0` (`0.65`) | `"dark"` |
| `0.94` (Ch 6 Conversion) | `#0E1D24` | `#F6DFAC` (`1.35`) | `#4B8498` (`0.78`) | `"dark"` |
| `1.00` (Ch 7 Closing) | `#091116` | `#EAD8B1` (`0.95`) | `#3B778C` (`0.55`) | `"dark"` |

*(Ivory clearing contrast guard: HTML text on Ch 4 switches to `#0E1A20` / `#24424E` inside the `#F0E9DA` veil so contrast never dips below `7.5:1` during mid-transition!)*

---

## 3. Reverse Scroll & Fast Scroll Edge Cases

- **Reverse scroll:** Scrolling from `Ch 5 → Ch 4 → Ch 2 → Ch 1` reverses `Pour Scroll` fill level, smoothly swaps nav `data-surface` back from `"ivory"` → `"dark"`, re-expands the separated dual streams, and restores the hero V composition.
- **Anchor link jumps (`/#card-studio` from header/footer):** Uses smooth native scroll; `ScrollTrigger` callbacks evaluate **all** active markers deterministically via `onRefresh` / `pageScroll`, never getting stuck on an old chapter.
- **Velocity-aware secondary motion:** `scrollVelocity = clamp((currY - prevY) / dt, -4, 4)` gently tilts the Silk Page crests (`±0.08`) and elongates subtle specular highlights along the Pour Scroll river — **never** stretching readable DOM typography!
- **Estimated V2 homepage scroll height:** `~5,800–6,400 px` at `1440×900` (flowing spacious beats, ~15–25% more breathing room than V1's cramped `5,054 px`, zero empty voids).
- **Mobile scroll height:** Naturally reflows into single-column fluid flow (`~5,200–5,900 px` at `390×844`), zero sticky pinning traps.
