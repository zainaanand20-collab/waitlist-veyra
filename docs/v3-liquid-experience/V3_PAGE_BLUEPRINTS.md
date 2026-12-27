# VEYRA V3 — Page-by-Page Blueprints

**Global Shell:**
- **Scroll-Morphing Adaptive Navbar (`SiteHeader.tsx`):**
  - At `scrollY < 32px`: **Full-width airy transparent header** (`bg-transparent`, zero heavy capsule boxing the hero top sky!) with clean hairline bottom fade only when scrolled.
  - At `scrollY >= 32px`: Smoothly compresses into a **floating `LG-01` optical capsule** (`height: 52px`, `top: 12px`, `backdrop-filter: blur(18px) saturate(145%)` + pre-baked Snell's-law rim).
  - **Active-Section Gliding Pill:** Continuous `IntersectionObserver` tracks `#convergence` (*Vision*), `#people` (*People*), `#journey` (*Journey*), `#card-studio` (*Card*), gliding one pale specular `layoutId` pill smoothly beneath the active link!
  - **Anchor Safety:** Every homepage anchor sets `scroll-mt-[96px]` (mobile `scroll-mt-[84px]`) so jumped headings NEVER tuck under the floating navbar!
- **Footer (`SiteFooter.tsx`):** Serene `#071015` basin with hairline champagne-gold divider, exact preserved links, Demo Inbox, Asset Credits (CC BY 4.0 + CC0), Demo Controls, draft & disclaimer lines.

---

## 1. Homepage (`/`) — Continuous "Experience in Motion" Canvas
- **Ch 0–1 (Hero):** Open full-viewport cool ink-sapphire velvet. Left-aligned Cormorant display (`Your experience isn’t done yet.`), concise support copy, magnetic gold CTA (`Claim your founding card`), subtle secondary link (`Explore the vision`). Right third owns **unified `HeroSculptureV3`** (welded tapered gold ribbons + solid brushed V + flanking `LG-06` curved glass prism arcs). Discreet bottom capsule holds `Play/Pause/Skip/Replay`.
- **Ch 2 (Experience Meets Opportunity):** Open asymmetric editorial composition — **NO boxed panels**. Left column sticky headline + hairline *Experience* / *Opportunity* legend; right column airy staggered `V-E-Y-R-A` letters. Tapered liquid-gold ribbons flow calmly through the **center gutter**, keeping reading areas pristine.
- **Ch 3 (Four Perspectives):** Left: `LG-02` dual-indicator glass selector (`Professionals`, `Students`, `Founders`, `Small Businesses` — gliding hover + active spring pill!) above calm editorial glass detail surface. Right: **machined `PerspectiveHorizonV3`** orbital sculpture replacing V2's primitive shapes!
- **Ch 4 (Journey to Membership):** Curved *Pour Scroll* liquid wipe into luminous **`#F4EFE3` Ivory Paper**! Three staggered milestones (`01`, `02`, `03`) joined by one graceful champagne-gold SVG stream — zero cards, `> 9:1` dark-on-ivory contrast. Header switches cleanly to **`LG-01` Ivory Glass**.
- **Ch 5 (Founding Card Studio):** Pure dark sapphire-slate cyclorama (zero olive/beige wash!). Left: Edition toggle (*Professional Teal & Gold* / *Student · Founder · Business Ivory & Teal*) + `LG-03` Flip / Zoom / Reset buttons + primary CTA. Right: **Opaque physical beveled `FoundingCard3D`** with softbox sheen, Flashlight grazing light, feathered radial contact shadow, and drag-to-rotate slot.
- **Ch 6 (Closing Convergence):** Card hard-culled (`visible = false`). Centered spacious `"Join the founding waitlist."` + twin outer-edge gold horizon arcs + magnetic gold CTA & quiet `"Inspect Admin Demo"` link.

## 2. Waitlist Onboarding (`/join`)
- Quiet calm sapphire-ink background (minimal 2D/low-intensity background flow so typing feels effortless!).
- Centered `LG-04` Optical Vessel (`radius: 32px`, `0.52` dark ink-teal translucency, **zero SVG displacement over inputs**).
- Preserved 5 steps (`Who you are` → `Identity & city` → `Focus & expertise` → `Optional contact` → `Review & consent`), singular role labels under *"I am joining as a…"*, converging-V progress curve, separate unchecked privacy & marketing consents, duplicate-email recovery (`Access my card →`), and under-18 strict defaults (no phone/LinkedIn).

## 3. Simulated Email Verification (`/verify-email`)
- `LG-04` vessel with crisp 6-digit numeric OTP boxes (paste, keyboard arrows/backspace, error shake, resend countdown, expiry handling), clear `"Simulated Demo Mode"` badge, one-click `"Fill demo code"` + Demo Inbox trigger. Zero real emails sent.

## 4. Founding Membership Reveal (`/reveal`)
- Full-bleed quiet cinematic stage executing the `3.8 s` Reveal sequence (`V3_MOTION_CHOREOGRAPHY.md` §3).
- Immediate `Skip to card`, post-reveal `Replay reveal`, balanced single-row `LG-02` floating action dock (`Download card`, `Share card`, `Flip to QR`, `View my card`, `Verify link`), opaque PNG export modal (`1012×638`, `1080×1080`, `1080×1920`).

## 5. My Card (`/my-card`)
- Confirmed `HTTP 200` (zero genuine 404). Two states: (a) unauthenticated calm retrieval form with Demo Inbox preview link; (b) authenticated interactive 3D card stage + `LG-04` profile correction & privacy controls (`Unsubscribe`, `Delete my data` modal with QR invalidation).

## 6. Public QR Verification (`/verify/[token]`)
- Minimal, authoritative trust card (`LG-04`, zero flashy 3D distraction!). Distinct unmistakable states: **Valid** (`Active Waitlist Member`, first-name-only for under-18!), **Revoked** (`Membership Revoked`), **Invalid** (`We couldn’t verify this link.`). Always displays *"This card confirms waitlist membership, not verified professional credentials."*

## 7. Privacy Notice (`/privacy`)
- Reading-comfort **zero-WebGL** archival ivory-paper sheet (`#FAF7F0` / `#0E1A20`) with draft banner pending legal review, `13 May 2027` milestone, plain English copy, data correction & deletion links.

## 8. Admin Console (`/admin`)
- Operational clarity **zero-WebGL** shell using restrained `LG-04` surfaces. Synthetic demo dataset badge, search, role & status filters, member detail drawer, Revoke / Reinstate actions, CSV export, Demo Reset, Activity Log, 2FA future spec modal.

## 9. System States (`error.tsx`, `not-found.tsx`, Offline Banner, Demo Inbox, Credits)
- Consistent `VEYRA` typography, `LG-05` rounded glass modal sheets, Escape focus restore, clear recovery CTAs.
