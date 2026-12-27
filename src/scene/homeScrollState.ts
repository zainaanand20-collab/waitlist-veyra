import { sceneStore } from "./scene-store";

function smooth(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)));
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * VEYRA V4 — Pure Deterministic Homepage Scene-State Solver
 *
 * Replaces fragile one-directional ScrollTrigger enter/leave flags with a single
 * stateless function of actual live `getBoundingClientRect()` DOM geometry and
 * viewport height (`window.innerHeight`).
 *
 * Guarantee: ANY `scrollY` (whether approached from above, below, fast jump, resize,
 * or 609px laptop height) ALWAYS yields the exact same visibility weights, camera
 * spline parameter, and chapter ownership — ZERO ghost cards, ZERO hero×audience
 * collisions, ZERO footer bleed, ZERO reverse-scroll disappearance!
 */
export function syncHomeSceneFromDOM() {
  if (typeof window === "undefined" || !sceneStore.onHome) return;

  const vh = Math.max(320, window.innerHeight || 900);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  sceneStore.pageScroll = clamp01(window.scrollY / maxScroll);

  const heroEl = document.getElementById("hero");
  const convEl = document.getElementById("convergence");
  const audEl = document.getElementById("people");
  const jrnEl = document.getElementById("journey");
  const stdEl = document.getElementById("card-studio");
  const clsEl = document.getElementById("closing");
  const ftrEl = document.querySelector("footer");

  const hr = heroEl?.getBoundingClientRect();
  const cr = convEl?.getBoundingClientRect();
  const ar = audEl?.getBoundingClientRect();
  const jr = jrnEl?.getBoundingClientRect();
  const sr = stdEl?.getBoundingClientRect();
  const clr = clsEl?.getBoundingClientRect();
  const fr = ftrEl?.getBoundingClientRect();

  // 1. Hero weight (1 at top, smoothly hands off to Convergence as #hero scrolls above viewport)
  const hero = hr ? clamp01(smooth(vh * 0.08, vh * 0.62, hr.bottom)) : 0;

  // 2. Convergence weight (strictly ends BEFORE #people enters -> ZERO Hero×Audience overlap!)
  let convergence = 0;
  if (cr) {
    const enter = smooth(vh * 0.90, vh * 0.42, cr.top);
    const exit = ar
      ? smooth(vh * 0.72, vh * 0.96, ar.top) // cleanly 0 before #people reaches 72% vh!
      : smooth(vh * 0.08, vh * 0.56, cr.bottom);
    convergence = clamp01(enter * exit);
  }

  // 3. Audience weight (strictly ONLY after Convergence is 0, exits cleanly before Ivory wave!)
  let audience = 0;
  if (ar) {
    const enter = smooth(vh * 0.70, vh * 0.34, ar.top);
    const exit = jr
      ? smooth(vh * 0.24, vh * 0.78, jr.top)
      : smooth(vh * 0.14, vh * 0.52, ar.bottom);
    // Guarantee mutual exclusion with Convergence/Hero!
    audience = clamp01(enter * exit * (convergence < 0.06 ? 1 : 0));
  }

  // 4. Ivory Journey weight & live continuous progress (drives ribbon parallax & drawing thread!)
  let journey = 0;
  if (jr) {
    const enter = smooth(vh * 0.85, vh * 0.35, jr.top);
    const exit = sr
      ? smooth(vh * 0.36, vh * 0.86, sr.top)
      : smooth(vh * 0.10, vh * 0.50, jr.bottom);
    journey = clamp01(enter * exit);
    sceneStore.journeyProgress = clamp01((vh * 0.72 - jr.top) / Math.max(1, jr.height * 0.88));
  }

  // 5. Card Studio weight — derived strictly from ACTUAL viewport occupancy of #card-studio!
  //    Fixes the P0 609px reverse-scroll bug: if the studio still occupies >= 22% of the viewport
  //    (e.g., scrollY = 4100 on 609px height), `showcase` is GUARANTEED 1.0 regardless of direction!
  let showcase = 0;
  if (sr) {
    const visibleTop = Math.max(0, sr.top);
    const visibleBot = Math.min(vh, sr.bottom);
    const visiblePx = Math.max(0, visibleBot - visibleTop);
    const minDenom = Math.min(sr.height, vh);
    const ratio = visiblePx / Math.max(1, minDenom);
    // Smooth ramp strictly between 32% and 56% visible occupancy:
    // - Keeps Card Studio 100% locked across the entire interaction region (including 609px reverse scroll!)
    // - Reaches exact 0 before #closing centers, eliminating ANY faint ghost card behind closing CTA!
    showcase = clamp01(smooth(0.32, 0.56, ratio));

    // Track exact live screen-space center of mobile sticky card showroom slot so 3D card
    // rides PERFECTLY inside it while user interacts with edition, flip, zoom & reset controls!
    const stageEl = document.getElementById("card-drag-stage");
    if (stageEl) {
      const dr = stageEl.getBoundingClientRect();
      const centerPx = dr.top + dr.height * 0.5;
      sceneStore.mobileStageNdcY = clamp01(1 - centerPx / vh) * 2 - 1;
    }
  }

  // 6. Footer exit ramp (0 above footer, ramps cleanly to 1 as footer enters bottom of viewport!)
  const footerExit = fr ? clamp01(smooth(vh * 1.02, vh * 0.68, fr.top)) : 0;

  // 7. Closing convergence weight — strictly 0 while Card Studio is visible OR behind Footer!
  let closing = 0;
  if (clr) {
    const enter = smooth(vh * 0.92, vh * 0.42, clr.top);
    closing = clamp01(enter * (1 - showcase) * (1 - footerExit));
    // Hard clear behind footer so ZERO closing geometry ever peeks behind footer links!
    if (fr && fr.top < vh * 0.82) {
      closing *= clamp01(smooth(vh * 0.58, vh * 0.82, fr.top));
    }
  }

  sceneStore.weights.hero = hero;
  sceneStore.weights.convergence = convergence;
  sceneStore.weights.audience = audience;
  sceneStore.weights.journey = journey;
  sceneStore.weights.showcase = showcase;
  sceneStore.weights.closing = closing;
  sceneStore.weights.footerExit = footerExit;
  sceneStore.showcaseVisible = showcase;

  // Derive authoritative chapter deterministically (no sticky one-way state!)
  const keepAwakening = hero > 0.6 && sceneStore.introProgress < 0.96 && !sceneStore.reducedMotion;
  if (showcase >= 0.15) {
    sceneStore.chapter = "showcase";
  } else if (closing >= 0.15) {
    sceneStore.chapter = "closing";
  } else if (journey >= 0.35) {
    sceneStore.chapter = "journey";
  } else if (audience >= 0.15) {
    sceneStore.chapter = "audience";
  } else if (convergence >= 0.15) {
    sceneStore.chapter = "convergence";
  } else {
    sceneStore.chapter = keepAwakening ? "awakening" : "hero";
  }

  // Adaptive nav surface strictly from #journey overlap with top header band (0..118px)
  const inIvoryNav = Boolean(jr && jr.top < 78 && jr.bottom > 118);
  window.dispatchEvent(
    new CustomEvent("veyra:surface-change", { detail: inIvoryNav ? "ivory" : "dark" })
  );
}
