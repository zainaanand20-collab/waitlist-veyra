"use client";

import React, { useEffect, useRef, useState } from "react";

export type GlassPreset =
  | "nav"
  | "nav-ivory"
  | "selector"
  | "control"
  | "vessel"
  | "modal"
  | "modal-ivory"
  // Backwards-compatible V2 aliases mapped cleanly to V3 optical hierarchy
  | "teal"
  | "teal-strong"
  | "ivory"
  | "adaptive"
  | "adaptive-ivory";

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  preset?: GlassPreset;
  /** Corner radius in px (999 for capsule/pill) */
  radius?: number;
  /** Enable subtle shared-sprite Snell's-law bezel refraction on Chromium desktop */
  refract?: boolean;
  /** Enable pointer-tracked warm specular catch-light */
  specular?: boolean;
  /** Deprecated V2 props accepted silently for zero churn across secondary screens */
  bevelDepth?: number;
  refractScale?: number;
  aberration?: number;
  lightweight?: boolean;
  children: React.ReactNode;
}

const PRESET_MAP: Record<GlassPreset, string> = {
  nav: "veyra-lg-nav",
  "nav-ivory": "veyra-lg-nav-ivory",
  selector: "veyra-lg-selector",
  control: "veyra-lg-control",
  vessel: "veyra-lg-vessel",
  modal: "veyra-lg-modal",
  "modal-ivory": "veyra-lg-modal-ivory",
  teal: "veyra-lg-selector",
  "teal-strong": "veyra-lg-vessel",
  ivory: "veyra-lg-nav-ivory",
  adaptive: "veyra-lg-control",
  "adaptive-ivory": "veyra-lg-nav-ivory",
};

import { isSoftwareRenderer } from "@/scene/gpu-tier";

function canUseSharedRefract(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined" || !CSS.supports) {
    return false;
  }
  if (window.innerWidth < 768) return false;
  if (window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches) return false;
  if (isSoftwareRenderer()) return false;
  const ua = navigator.userAgent;
  const safariOnly = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
  if (safariOnly) return false;
  return (
    CSS.supports("backdrop-filter", "url(#veyra-glass-refract)") ||
    CSS.supports("-webkit-backdrop-filter", "url(#veyra-glass-refract)")
  );
}

/**
 * VEYRA V3 — 0ms-CPU Optical Liquid Glass Container
 * Eliminates V2's per-component SDF pixel loops, `canvas.toBlob()` stalls,
 * and 3-pass R/G/B compositor freezes by referencing ONE globally pre-baked
 * Snell's-law squircle normal map sprite (`/assets/glass/squircle_normal_128.png`).
 *
 * Text & interactive controls ALWAYS live in a crisp sibling `z-10` layer above
 * optical refraction so typography never blurs or warps.
 */
export function GlassSurface({
  preset = "selector",
  radius = 28,
  refract = true,
  specular = true,
  lightweight = false,
  refractScale,
  className = "",
  children,
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: GlassSurfaceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [useRefract, setUseRefract] = useState(false);

  const allowRefract = refract && !lightweight && refractScale !== 0;

  useEffect(() => {
    if (!allowRefract) {
      setUseRefract(false);
      return;
    }
    setUseRefract(canUseSharedRefract());
  }, [allowRefract]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (specular && e.pointerType === "mouse" && rootRef.current) {
      const r = rootRef.current.getBoundingClientRect();
      rootRef.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
      rootRef.current.style.setProperty("--my", `${e.clientY - r.top}px`);
      rootRef.current.style.setProperty("--spec-op", "1");
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (specular && rootRef.current) {
      rootRef.current.style.setProperty("--spec-op", "0");
    }
    onPointerLeave?.(e);
  };

  const isIvory =
    preset === "nav-ivory" ||
    preset === "modal-ivory" ||
    preset === "ivory" ||
    preset === "adaptive-ivory";

  return (
    <div
      ref={rootRef}
      data-refract={useRefract ? "true" : "false"}
      data-glass-preset={preset}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        borderRadius: radius >= 999 ? "9999px" : `${radius}px`,
        ...style,
      }}
      className={`veyra-glass-shell ${PRESET_MAP[preset]} ${className}`}
      {...rest}
    >
      {/* Dedicated shared-sprite Snell bezel refraction layer (Chromium desktop, 0ms CPU!) */}
      {useRefract && (
        <span
          aria-hidden="true"
          className="veyra-lg-refract-backdrop"
          style={{ borderRadius: "inherit" }}
        />
      )}

      {/* Dual-tone directional optical prism rim (warm top-left -> cool sapphire bottom-right) */}
      <span
        aria-hidden="true"
        className={`veyra-lg-prism-rim ${isIvory ? "veyra-lg-prism-rim-ivory" : ""}`}
      />

      {/* Top specular glass lip */}
      <span
        aria-hidden="true"
        className={`veyra-lg-top-lip ${isIvory ? "veyra-lg-top-lip-ivory" : ""}`}
      />

      {/* Pointer-tracked optical highlight */}
      {specular && <span aria-hidden="true" className="veyra-glass-specular" />}

      {/* Crisp sibling foreground layer — zero distortion */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
