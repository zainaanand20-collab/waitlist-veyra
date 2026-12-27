# VEYRA — Project Status

**Last Updated:** 2026-12-27 (Local)  
**Active Milestone:** **`VEYRA V4 — Artistic Refinement`**  
**Active Gate:** **CHECKPOINT 5 COMPLETE — FINAL VISUAL APPROVAL GATE (Local Preview Only; NO New Public Deploy)**

---

## Milestone History
- **V1 Prototype:** Complete (local commit `6d4b419`).
- **V2 — Liquid Convergence:** Complete, archived at commit `91859f6` (`VEYRA_V2_LIQUID_CONVERGENCE_REVIEW.zip`). Independent review rated V2 ~**7.7 / 10**.
- **V3 — The Liquid Experience:** Complete, committed at **`5bd10e1`** (tagged **`v3-rollback`**), `VEYRA_V3_LIQUID_EXPERIENCE_REVIEW.zip` (`65.83 MB`). Independent live-browser review rated V3 ~**8.2 / 10**.
- **V4 — Artistic Refinement (Checkpoints 1–5):**
  - **CP1–CP2:** Approved Direction C (*Calligraphic Liquid Silk & Blown Sapphire Glass*) bespoke hero sculpture.
  - **CP3:** Contour-arch Liquid Glass navigation (`veyra-lg-nav`, `veyra-nav-contour-*`) + connected scroll choreography + `0px` `Replay Intro`.
  - **CP4 + P0 Desktop Fixes:** Pure deterministic DOM-rect scroll ownership (`src/scene/homeScrollState.ts`), 4 bespoke satin-gold & sapphire audience metaphors (`PerspectiveHorizonV4.tsx`), separated `"Drag card to rotate"` caption, verified `1366×609` reverse-scroll persistence, deployed to Vercel production at **`https://veyra-prototype-sigma.vercel.app`**.
  - **CP5 (Local Only — NOT deployed!):** P0 mobile compact sticky Card Studio showroom (`320–414px`, `touch-action: none`), enlarged & center-snapped mobile Hero/Audience sculptures, Ch 2 gutter clearance, right-corridor Ivory curves + concentric-etched Leica-style optical lens, zero ghost card behind Closing, Admin removed from header nav (kept in footer), British English & edition naming verified. Honest evidence-backed score: **`9.3 / 10`** (real hardware Iris Xe / Galaxy S22 FPS still unmeasured).

---

## V4 Checkpoint 5 Completion Checklist
- [x] **P0 Mobile Card Studio (`320 / 360 / 390 / 414px`):** Card + controls visible together (`360/390/414px`), `touch-action: none` (`mobileDragScrollDeltaY: 0`), `0px` overflow, reverse-scroll QR persistence, `v4-mob-390-card-showroom-demo.webm`.
- [x] **P1 Artistic Polish:** Center-snapped mobile Audience sculpture, tight mobile rhythm, clean Ch 2 gutter, margin-corridor Ivory paths + etched lens, reinforced Liquid Glass contour depth & press feedback, Admin scoped to footer.
- [x] **P2 Regressions:** `homeScrollState.ts` bidirectional determinism, `v4-desk-p2-609-reverse.png`, zero ghost card on Closing (`v4-desk-06-closing.png`), clean Footer, `replayJumpPx: 0`, full E2E + 4 pixel-exact PNG exports.
- [x] **Documentation & Review ZIP:** `docs/v4-artistic-refinement/V4_CHECKPOINT_5_ASSESSMENT.md`, updated status/recovery docs, `C:\Users\taras\Downloads\VEYRA_V4_ARTISTIC_REFINEMENT_REVIEW.zip`.
- [ ] **Owner Visual Approval & CP5 Production Deploy:** **PAUSED awaiting explicit approval.**
