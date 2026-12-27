export type GpuTier = "high" | "low" | "fallback";

export function detectGpuTier(): GpuTier {
  if (typeof window === "undefined") return "low";

  // Check WebGL availability cleanly without polluting DOM
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return "fallback";
  } catch {
    return "fallback";
  }

  const isNarrow = window.innerWidth < 768;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;

  if (isNarrow || lowMemory || lowCores) return "low";
  return "high";
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
