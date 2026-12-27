# VEYRA — Motion Choreography

## 1. Persistent Scene Orchestration

One single `<VeyraCanvas />` mounted inside the root client layout (across `/` and `/join`, `/verify-email`, `/reveal`, smoothly suspended/hidden on text-dense routes like `/admin` and `/privacy`, and reused on `/my-card` for interactive inspection).

- **State Machine:** `SceneChapter` enum (`awakening` | `hero` | `convergence` | `audience` | `showcase` | `join` | `verify` | `reveal` | `complete` | `myCard`).
- **Scroll Coupling:** GSAP ScrollTrigger (`scrub: 0.75` smooth damping) writes normalized chapter progress `p ∈ [0, 1]` into a **non-React mutable store** (`sceneStore.ts`) read inside R3F `useFrame`. **Zero React re-renders on scroll ticks.**
- **Pointer Coupling:** Damped critically-smooth spring (`stiffness: 80`, `damping: 20` equivalent exponential lerp `1 - exp(-k * dt)`) translating pointer `[-1, 1]` to subtle camera parallax (`±0.28` X, `±0.16` Y) and path bending. Disabled on touch idle & reduced motion.
- **Frame Delta Clamping:** `dt = Math.min(clock.getDelta(), 0.05)` so tab-switching never causes teleportation.
- **Reduced Motion Contract:** `useReducedMotion()` switches all camera paths to instant cross-faded resting poses, stops continuous orbital rotation, disables sheen sweeps/parallax, and turns Chapter 7 reveal into a clean `300ms` opacity fade onto the resting card.

---

## 2. Camera Grammar (Desktop 1440×900 Baseline)

| Chapter | Camera Pos `[x, y, z]` | LookAt `[x, y, z]` | FOV | Lighting Mood | Focal Object |
|---|---|---|---|---|---|
| **Ch 0: Awakening** | `[0, 0.2, 8.2]` → `[0, 0.0, 6.8]` | `[0, 0, 0]` | `36°` | Deep Ink + sharp key glint | Dual paths → V emblem |
| **Ch 1: Hero** | `[1.6, 0.35, 6.4]` | `[-0.85, 0.0, 0]` | `35°` | Ferndale Warm Dark | V + phase-shifted knot right; headline left |
| **Ch 2: Experience ↔ Opportunity** | `[0, 0.1, 7.6]` → `[-1.8, 0.8, 6.2]` → `[0, 0, 6.0]` | `[0, 0, 0]` | `38°` | Dual-split warm/teal key | Paths separate (contrast) then reconnect |
| **Ch 3: People of VEYRA** | `[1.4, 0.25, 5.8]` (subtle role yaw `±14°`) | `[-0.5, 0.0, 0]` | `36°` | Role-keyed bias (Gold vs Teal vs Ivory) | Highlighted knot strand / focal node |
| **Ch 4: Card Showcase** | `[0.9, 0.25, 5.2]` (user orbit override) | `[-0.55, 0, 0]` (mobile: `[0, -0.35, 0]`) | `30°` | Ferndale (Teal) ↔ Studio Small (Ivory) | Founding Member Card (`3.172 × 2.000`) |
| **Ch 5: Join VEYRA** | `[0, -0.4, 8.8]` | `[0, 0, -1.5]` | `40°` | Calm lowered intensity (`0.55`) | Distant slowly weaving paths framing form |
| **Ch 6: Email Verification** | `[0, 0.0, 7.8]` | `[0, 0, -1.0]` | `38°` | Quiet focused ink + faint pulse | Symmetrical near-converged V halo |
| **Ch 7: Card Reveal** | `[0, 0.35, 7.2]` → `[0, 0.08, 4.9]` | `[0, 0, 0]` | `30°` | Theatrical dark → focused key sweep | V draws → card rotates in → 1 gold sweep |
| **Ch 8: Completion** | `[0, 0.0, 5.3]` | `[0, 0, 0]` | `31°` | Warm balanced studio | Interactive floating card |

*Mobile (`< 768px`)* pulls camera Z back by `×1.32–1.45` and raises `LookAt.y` so focal geometry occupies the upper viewport cleanly above copy without clipping or overflow.

---

## 3. Chapter-by-Chapter Beat Sheet

### Chapter 0 — The Awakening (`0.0 s – 3.4 s`, skippable & non-blocking)
- **Frame 0 (0.0 s):** Ink `#0E1A20` scene visible immediately. Header (`VEYRA` + **`Claim your founding card`** button) rendered at `opacity: 1` from Frame 0 — zero splash gate.
- **0.0–1.5 s:** Gold Experience path (`#C9A96B` / `#EBE0A0`) sweeps in from `(-4.5, 1.8, -1.6)`; Teal Opportunity path (`#1F4A5A` / `#F4EFE3` Fresnel rim) sweeps in from `(+4.5, 1.8, +0.9)`. Gentle cubic-bezier easing (`ease-convergence`).
- **1.5–2.2 s:** Both paths touch the exact vertex `(0, -0.95, 0)`, extinguishing travelling tail glow slightly as the crisp beveled **3D V emblem** catches a single warm specular glint.
- **2.0–2.8 s:** HTML/SVG wordmark letters **`E` · `Y` · `R` · `A`** rise softly (`translateY(16px → 0)`, `opacity 0 → 1`, stagger `90ms`).
- **2.6–3.4 s:** Subhead **`Where Experience Continues.`** fades in; scene rests smoothly in interactive Hero state (`Play` / `Pause` / `Skip` controls tucked subtly bottom-left, `>= 44px` tap target).
- **Skip Action:** Instantly jumps timeline to `t = 3.4 s` resting Hero state cleanly in `< 150ms`.

### Chapter 1 — The Hero Experience
- Primary headline **`Your experience isn't done yet.`** + concise supporting line + **`Claim your founding card`** + quiet secondary scroll anchor (`Explore the vision`).
- Phase-shifted **Quantum Knot** (desktop) / **Torus Knot** (mobile) rotates calmly (`~0.08 rad/s`) at `[1.9, 0.1, -0.8]`, gently reacting to pointer tilt (`±5°`).
- No rapid spinning, no rainbow flashes, zero text overlap across `360–1920px`.

### Chapter 2 — Experience Meets Opportunity (Scroll-Driven Story)
- Pinned desktop editorial track (`~240vh` height; non-trapping compact flow on mobile) mapped cleanly to PDF p.5 copy:
  - **Beat 2A (0–33%):** *Why join* — two paths arc apart (`±2.2 units` X), Gold side illuminated warm, Teal side cool ivory; concise statement on accumulated expertise vs emerging ambition.
  - **Beat 2B (33–66%):** *Three Steps* — Step 1 (*Join as a professional, student, founder or small business.*), Step 2 (*Get your VEYRA founding member card.*), Step 3 (*Be among the first to hear when we open.*) glide cleanly upward (`translateY(24px → 0)`, staggered) beside the converging camera sweep.
  - **Beat 2C (66–100%):** Paths re-lock along the central axis, handing off smoothly into the audience space.

### Chapter 3 — The People of VEYRA (Interactive Audience Selector)
- Horizontal/editorial segmented selector (keyboard arrow-navigable `tablist`):
  - **Professionals:** Warm Gold spotlight sweeps onto Gold knot strand (`emissive: #C9A96B`), camera yaws right `+8°`, card preview bias → Deep Teal + Gold.
  - **Students:** Cool Ivory/Teal highlight dominates, crisp high-angle yaw `-8°`, card preview bias → Ivory + Teal.
  - **Founders:** Balanced dual-strand highlight, tight forward focus, card preview bias → Ivory + Teal.
  - **Small Businesses:** Grounded low horizon angle, warm Teal/Gold blend, card preview bias → Ivory + Teal.
- Each state transitions smoothly over `600ms` (GSAP tween on lighting/shader uniforms) and offers a direct pre-selected CTA (`Join as a Professional →` linking to `/join?role=professional`).

### Chapter 4 — Founding Membership Card Studio
- Knot gently fades/scales back behind deep ink fog (`opacity/scale → 0`, never popping out).
- Virtual studio floor fade-in + **Sample Founding Member Card** sweeps up from `y = -1.6` to `0`, settling into an angled ¾ perspective (`rotY = -0.32 rad, rotX = 0.08 rad`).
- **Interactions:**
  - Pointer hover tilt (spring-damped `±12°`)
  - Drag orbit (`±180°` yaw with smooth inertia back or free inspection)
  - Accessible **Flip Card** button (`180°` Y-axis spring rotation revealing scannable sample QR back)
  - **Variant Toggle** (`Professional · Deep Teal` ↔ `Student / Founder / Business · Ivory`) cross-fading **Ferndale Studio 09** ↔ **Studio Small 09** lighting rigs!
  - Controlled Zoom (`-` / `+` buttons + clamp `z ∈ [3.8, 6.4]`; wheel does **not** hijack page scroll unless user explicitly focuses/toggles inspect mode).

### Chapter 5 — Join VEYRA (Form Journey)
- Background 3D scene recedes gently behind an Ink vignette scrim (`opacity 0.55` on shader), **zero distraction** while typing.
- Each step (`1→5`) nudges the two distant background paths closer by `20%`, mirroring the HTML converging-V progress indicator above the card-less editorial form step.
- Step transitions: horizontal/vertical `24px` calm cross-slide (`260ms`, `ease-architectural`).

### Chapter 6 — Email Verification
- Paths hover near convergence (`85%`) pulsing softly once every `4.5 s` (breathing cadence).
- Wrong OTP triggers a restrained single `6px` horizontal shake on the 6-digit row + calm terracotta inline hint (no loud buzzer flashing).
- Successful verification pauses `180ms` for the green/teal confirmation checkmark, then smoothly triggers route/view transition into Chapter 7.

### Chapter 7 — Founding Member Card Reveal (~4.4 s total, unforgettable & restrained)
Exact 10-beat sequence (Prompt Ch 7 & PDF p.3):
1. `0.0–0.45 s` — Verification panel gently fades and slides down (`+18px → fade`).
2. `0.35–1.35 s` — Two luminous paths sweep across the dark stage from opposite sides.
3. `1.15–1.85 s` — Paths snap smoothly into the crisp beveled **VEYRA `V`**.
4. `1.70–2.35 s` — Camera glides forward (`z: 7.2 → 5.4`, FOV `30°`), emblem dissolves subtly into the card silhouette.
5. `2.25–3.25 s` — Actual personalized **Founding Member Card** pivots smoothly from angled edge-on (`rotY: -1.25 rad → -0.14 rad`) into key light (physically convincing momentum, slight overshoot damped critically).
6. `3.15–4.00 s` — **Single controlled metallic gold sheen sweep** passes diagonally across the card face (`uSheenProgress: -0.4 → 1.4`, custom shader / directional moving strip light reflection). Runs **once only**.
7. `3.85–4.40 s` — Card settles into gentle floating hover (`±0.035` Y bob, `0.35 Hz`) responding immediately to mouse/touch tilt.
8. `4.00 s+` — Actions fade calmly beneath card: **View my card**, **Download card**, **Share card**, **View verification**, **Return to homepage**.
- **Explicitly zero confetti, zero particle bursts, zero fireworks.**

### Chapter 8 — Completion
- Headline: **`You're on the list. Welcome to VEYRA.`**
- Calm floating interactive card persists beside actions; returning home transitions back to Chapter 1 with subtle V emblem resting motif.
