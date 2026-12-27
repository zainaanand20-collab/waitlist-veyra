# VEYRA V2 — Page-by-Page Blueprint

Every route retains **100% of V1's functional contract, validation rules, privacy protections, and synthetic demo behaviour**.

---

## 1. Homepage (`/`) — One Continuous Liquid Environment

### Chapter 0 — Awakening (0–3.2s, non-blocking)
- **Layout:** Clean dark Ink field. **Separate spatial planes** fix V1's `desktop-01` & `v1-tablet-1024-hero` collisions:
  - Upper/right open stage (centre on Awakening frame 0, shifting gently to right on settle) displays dual `LG-05` Liquid Gold streams converging into the straight-stroke VEYRA V + `EYRA` Jost wordmark (`letterReveal` staggered softly **once**).
  - Lower-left (desktop) / lower sheet (mobile) holds the **always-accessible** headline (`Your experience isn’t done yet.`), concise supporting sentence, primary `MagneticButton` CTA (`Claim your founding card`), secondary ghost pill (`Explore the vision`), and compact `LG-04` `Play/Pause` + `Skip` pill group.
  - **Responsive fix:** Remove V1's `md:mt-[32vh]` spacer that pushed `Pause/Skip` off-screen at `1024×768`. Use `min-h-[100dvh]` flex layout with safe-area padding (`pb-[max(1.5rem,env(safe-area-inset-bottom))]`).

### Chapter 1 — Identity / Hero
- Settled precision V emblem floats cleanly behind a restrained **LG-01 Clear Optical Glass Lens** (follows pointer softly on desktop; calm autonomous hover near emblem on touch).
- Silk Page deep-teal backdrop ripples faintly beneath pointer/click (`Pond Ripple`).
- Re-calibrated **Quantum Knot** (desktop `Ultra`/`High`/`Medium`) or **Torus Knot** (`Low`) sits quietly in deeper Z-depth behind the V — silky satin teal + soft muted gold ribbons, zero scratchy wireframe hairlines.
- Headline, CTA, and `"Where Experience Continues."` remain crisp HTML outside all WebGL/SVG distortion.

### Chapter 2 — Experience Continues (`#convergence`)
- **No stacked dark boxes!** Open asymmetric editorial typography anchored left (`max-w-lg`) paired with generous flowing space exposing the separating golden & teal `Pour Scroll` streams.
- Editorial contrast strip (`Experience` vs `Opportunity`) separated by slender tapered champagne/teal liquid lines rather than rigid `border-t` boxes.
- **V-E-Y-R-A Meaning** rendered as an airy vertical typographic cadence along the reuniting liquid thread — subtle scroll-activated luminance on each letter (`V · E · Y · R · A`) without boxed dividers.

### Chapter 3 — Different Journeys, Shared Future (`#people`)
- Accessible `role="tablist"` wrapped inside a **rounded-full `LG-02` floating glass capsule** with a smooth shared-element **`layoutId` morphing active pill** (`Professionals`, `Students`, `Founders`, `Small Businesses`).
- Selecting any role smoothly:
  1. Cross-glides editorial copy & value points (`AnimatePresence` direction-aware blur/slide `260ms`)
  2. Rotates `AudienceCompass` smoothly to the matching sculptural form (shadow-lifted machined gold strata, **crisp ivory `#F4EFE3`** crystal prism, interlocked gold+teal rings, grounded triple-arch bridge)
  3. Tints ambient `Sunset Scroll` lighting subtly toward the role's colour temperature
  4. Pre-selects `/join?role={id}` on the CTA button.
- Content floats directly over a feathered directional vignette + subtle `LG-02` accent sheet (mobile keeps compass above copy with clean vertical separation so nothing overlaps).

### Chapter 4 — The Journey to Membership (Ivory Clearing)
- Soft curved organic wave mask transitions seamlessly from Deep Teal into the **warm Champagne-Gold → Ivory clearing (`#F0E9DA`)** — dark Ink (`#0E1A20`) typography yields `>13:1` contrast!
- **Nav adapts automatically** (`data-surface="ivory"` → `LG-03` frosted ivory glass pill with dark Ink wordmark/links).
- The 3 exact PDF steps (*01 Join as a professional, student, founder or small business. / 02 Get your VEYRA founding member card. / 03 Be among the first to hear when we open.*) sit along a **staggered diagonal liquid-gold river** (`Pour Scroll`) — left, centre-right, left-balanced — **NO three identical rectangular boxes**.

### Chapter 5 — Founding Card Studio (`#card-studio`)
- Curved wave transitions softly back into a calm **studio cyclorama** (**NO hard `floorMat` band** — replaced by feathered radial contact shadow beneath the floating card!).
- **Variant switch:** Instant visual sync between `LG-02` morphing variant selector (`Professional · Deep Teal & Gold` / `Student · Founder · Business · Ivory & Deep Teal`) and 3D card material + HDRI cross-fade (**Ferndale Studio 09** for Teal, brighter neutral **Studio Small 09** `intensity: 0.78` for crisp `#F4EFE3` Ivory).
- **Interactions:** Rigid `Book Flip` front ↔ QR back, drag-to-orbit with momentum, `Flashlight Mode` grazing key light revealing beveled brushed metal micro-roughness, zoom `+/-`, reset, and clear `Sample Card · Preview` micro-label positioned **cleanly below the card shadow** (zero overlap!).
- **Mobile guard:** Studio card lives in a dedicated upper visual slot (`h-[300px]`) and fades smoothly out as user scrolls past the card studio, preventing V1's `mobile-07` bleed behind buttons.

### Chapter 6 — Claim Your Founding Card
- Streams converge softly into a serene central Champagne Gold focal glow framing a monumental Cormorant statement (`Join the founding waitlist.`) + single hero `MagneticButton` (`Claim your founding card`) + restrained secondary pill (`Inspect Admin Demo`).

### Chapter 7 — Closing Identity (`SiteFooter`)
- Organic curved top edge dissolves gently into `#091116` (no sharp rule jump).
- Calm 4-part layout: VEYRA mark + tagline + benefits honesty note + Demo pill; clean Experience / Membership / Governance links; Demo Email Inbox, Asset Credits & Demo Controls modals upgraded to `LG-04` / `LG-02` rounded dialogs.

---

## 2. Navigation (`SiteHeader.tsx`)

- **Desktop:** Floating centered/wide `rounded-full` adaptive Liquid Glass capsule (`top-4 mx-auto max-w-[1280px]`). Compacts slightly (`h-[62px] → h-[54px]`, tighter horizontal padding) past `scrollY > 48`. Contains `BrandLogo`, 5 links (`Vision`, `People`, `Card`, `My Card`, `Admin`) with shared-element morphing active dot/pill, Demo Inbox pill (when `emails.length > 0`), and `MagneticButton` CTA (`Claim your founding card`). Auto-switches `LG-02` dark ↔ `LG-03` ivory across Ch 4 and `/privacy`!
- **Mobile (`<1024px`):** Compact floating top capsule (`BrandLogo`, `Claim card`, Menu toggle button `44×44px`). Expanding morphs cleanly into a rounded `LG-02`/`LG-04` optical sheet with large `48px` touch targets, smooth backdrop settle, `Escape` / outside-tap dismissal.
- **Offline banner:** Floating rounded terracotta pill cleanly pinned above/below capsule without overlapping links.

---

## 3. Registration Wizard (`/join`)

- **Shell:** Generous centered `rounded-[28px]` **`LG-02` Tinted Teal Glass** container floating gracefully inside the converging gold paths (paths adjusted to cradle the rounded sides rather than poking sharply out the top!).
- **Progress indicator:** Smooth curved **converging-V liquid gold progress SVG** with glowing pearl vertex that fills continuously from Step 1 → 5 (`20% → 100%`).
- **Steps (unchanged 5-step data flow, zero unnecessary steps, inputs NEVER animate while typing):**
  1. Who you are — **FIXED singular role cards** (`Professional`, `Student`, `Founder`, `Small Business`) with morphing active ring + Age group (`18 or older` / `Under 18` privacy assurance callout with `13 May 2027` note).
  2. Identity & city — Full name, Email, City, Country, opt-in city visibility (`18+` only).
  3. Focus & expertise — Rounded pill focus tags (1–6), one short line (`0/200`), Experience range (`professional` only).
  4. Optional contact (`18+` only — auto-skipped for `under_18`) — LinkedIn, Phone.
  5. Review & separated consents — Summary card, unchecked-by-default required Privacy consent, separate unchecked-by-default Marketing consent (`18+` only), simulated bot verification check.
- **Preserved:** Session draft recovery, `?role=` pre-fill, duplicate email recovery link, offline error handling, British English validation text.

---

## 4. Email Verification (`/verify-email`)

- Curved `rounded-[28px]` `LG-02` glass capsule framed by calm breathing gold arcs.
- Six rounded `rounded-[16px]` numeric OTP wells with crisp focus ring glow, paste support, keyboard arrows/backspace, live countdown, resend cooldown, expired-state simulator, and **clearer simulated-delivery copy** (`"Simulated delivery to …"` instead of implying a real email left a server).
- On success: immediate acknowledgement pill (`Verified!`), capsule gently scales down (`0.96`, fades `0.3s`), routing seamlessly to `/reveal`.

---

## 5. Cinematic Membership Reveal (`/reveal`)

- **Immediate `Skip to card` button** accessible top-right for returning users or slow devices.
- Sequence (~`3.8s`):
  1. `0.0–0.4s`: Calm studio darkness settles.
  2. `0.3–1.35s`: Twin Liquid Gold (`LG-05`) streams descend smoothly & coalesce into the precision VEYRA V.
  3. `1.25–1.9s`: Single restrained **Pond Ripple** expands optically outward from the V vertex across the Silk plane.
  4. `1.5–2.8s`: Physical Founding Member Card glides forward with damped rigid **Book Flip** yaw settle (`~-22° → 0°`) into the clean central studio (no V emblem poking awkwardly out the top!).
  5. `2.7–3.5s`: Single controlled champagne-gold **Flashlight** sheen sweeps diagonally across the card face *once* (no harsh dead-centre dot!).
  6. `3.3–3.8s`: `"You’re on the list. Welcome to VEYRA."` + balanced single-row `LG-02` floating glass action dock (`Download card`, `Share card`, `Flip to QR`, `View my card`, `Verify link`) settle cleanly beneath the card shadow.
- Non-WebGL / Reduced-Motion fallback renders crisp high-res 2D card preview immediately with full download/share actions.

---

## 6. My Card (`/my-card`)

- Balanced asymmetric stage: interactive 3D card (`Flashlight` grazing light, rigid `Book Flip`, drag momentum, clean non-overlapping caption beneath shadow) paired with two rounded `LG-02` glass panels (`Correct my details` and `Privacy & data controls`: unsubscribe toggle + two-step destructive delete confirmation modal).
- Unauthenticated lookup form retains magic-link simulation via Demo Inbox with synthetic hint (`arvind.kulkarni@demo.veyra.example`).

---

## 7. Public Verification (`/verify/[token]`)

- Calm, trustworthy, minimal-effect `LG-02` glass card (zero flashy ripples/lenses).
- Unambiguous status iconography + badges:
  - **Valid:** `#8EC5B6` seal (`Active` — under-18 shows **first name only** with clear plain-English reason).
  - **Revoked:** `#E89A86` seal (`Revoked`).
  - **Invalid:** `#EBE0A0` seal (`We couldn’t verify this link.`).
- Mandatory disclaimer preserved verbatim: *"This card confirms waitlist membership, not verified professional credentials."*
- Remove jargon pill `"OPAQUE TOKEN"` → clean `"Verified Link"` / `"Public Check"`.

---

## 8. Privacy Notice (`/privacy`)

- **No WebGL behind reading prose** (`VeyraCanvas` stays suspended).
- Soft elevated `#FAF7F0` rounded reading sheet (`rounded-[28px]`) framed over calm `#0E1A20` with minimal `LG-03` top banner (`Draft notice pending founder and independent legal review before launch.`).
- Fix `"behavioral"` → `"behavioural"` and replace inline code `` `age_group` `` with plain prose (`"your age group"`). Retain `13 May 2027` India verifiable parental-consent milestone and all legal rights intact.

---

## 9. Admin Dashboard (`/admin`)

- **No WebGL background** (battery & readability first).
- Restrained `LG-04` adaptive surface treatment: rounded filter bar (`rounded-full` inputs/selects), softly rounded metric strip (`Total Demo Rows`, `Active Cards`, `Revoked Cards`, `Under-18 Pending 2027` — honestly labelled synthetic counts!), clean `rounded-[20px]` table container, accessible modal dialogs (`Details`, `2FA Spec`), working CSV export (formula-safe), revoke/reinstate, activity log, reset demo.
