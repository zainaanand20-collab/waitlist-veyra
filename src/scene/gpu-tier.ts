export type GpuTier = "ultra" | "high" | "medium" | "low" | "fallback";

const TIER_ORDER: GpuTier[] = ["ultra", "high", "medium", "low", "fallback"];

export function isSoftwareRenderer(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return true;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
      return /swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer);
    }
  } catch {
    return true;
  }
  return false;
}

export function detectGpuTier(): GpuTier {
  if (typeof window === "undefined") return "medium";

  // Allow QA verification of specific tiers via query param (?quality=low|fallback|ultra)
  const sp = new URLSearchParams(window.location.search);
  const override = sp.get("quality");
  if (
    override === "ultra" ||
    override === "high" ||
    override === "medium" ||
    override === "low" ||
    override === "fallback"
  ) {
    return override;
  }

  let hasWebGL2 = false;
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    if (gl2) {
      hasWebGL2 = true;
    } else if (!canvas.getContext("webgl")) {
      return "fallback";
    }
  } catch {
    return "fallback";
  }

  if (isSoftwareRenderer()) return "medium";

  const w = window.innerWidth;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const mem = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 8;
  const cores = typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : 6;
  const saveData = Boolean(nav.connection?.saveData);

  if (saveData || mem <= 2 || cores <= 2) return "low";
  if (w < 640 || mem <= 4 || cores <= 4 || !hasWebGL2) return "medium";
  if (w >= 1280 && mem >= 8 && cores >= 8 && hasWebGL2) return "ultra";
  return "high";
}

export function downgradeTierOneStep(current: GpuTier): GpuTier {
  const idx = TIER_ORDER.indexOf(current);
  if (idx < 0 || idx >= TIER_ORDER.length - 2) return current; // Never auto-drop into fallback unless context lost
  return TIER_ORDER[idx + 1];
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * One-way session hysteresis monitor:
 * Waits 2.0s warmup, tracks EMA frame time, and recommends a single step down
 * only if sustained frame time exceeds 42ms (<24 FPS) for 3.0 consecutive seconds.
 */
export class FrameBudgetMonitor {
  private warmup = 0;
  private emaMs = 16.7;
  private slowAccum = 0;
  private downgradedCount = 0;

  tick(rawDt: number): boolean {
    if (this.downgradedCount >= 2) return false;
    const clamped = Math.min(rawDt, 0.25);
    this.warmup += clamped;
    if (this.warmup < 2.0) return false;

    const ms = clamped * 1000;
    this.emaMs = this.emaMs * 0.92 + ms * 0.08;

    if (this.emaMs > 42) {
      this.slowAccum += clamped;
      if (this.slowAccum >= 3.0) {
        this.slowAccum = 0;
        this.emaMs = 20;
        this.downgradedCount += 1;
        return true;
      }
    } else {
      this.slowAccum = Math.max(0, this.slowAccum - clamped * 0.5);
    }
    return false;
  }
}
