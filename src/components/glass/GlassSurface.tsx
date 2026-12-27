"use client";

import React, { useEffect, useId, useRef, useState } from "react";

export type GlassPreset = "teal" | "teal-strong" | "ivory" | "adaptive" | "adaptive-ivory";

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  preset?: GlassPreset;
  /** Corner radius in px for Snell's-law SDF displacement map (999 for pill) */
  radius?: number;
  /** Rim band width that refracts light in px */
  bevelDepth?: number;
  /** Optical displacement strength in px (0 disables SVG displacement) */
  refractScale?: number;
  /** Subtle edge chromatic split in px (keep restrained 1-3px for luxury elegance) */
  aberration?: number;
  /** Enable pointer-tracked warm champagne specular highlight */
  specular?: boolean;
  /** Disable dynamic SVG map generation (for dense admin/input containers) */
  lightweight?: boolean;
  children: React.ReactNode;
}

function supportsUrlBackdropFilter(): boolean {
  if (typeof CSS === "undefined" || !CSS.supports) return false;
  return (
    CSS.supports("backdrop-filter", "url(#veyra)") ||
    CSS.supports("-webkit-backdrop-filter", "url(#veyra)")
  );
}

function isSafariLike(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
}

function prefersReducedTransparency(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
}

/** Signed distance to a rounded box centred at origin (<0 inside). */
function sdRoundedBox(px: number, py: number, halfW: number, halfH: number, r: number) {
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

/** Squircle-dome slope mapped through Snell's law (IOR ≈ 1.48) */
function bendFromDepth(x: number): number {
  const u = 1 - Math.min(1, Math.max(0, x));
  const denom = Math.pow(Math.max(1e-6, 1 - Math.pow(u, 4)), 0.75);
  const thetaI = Math.atan(Math.min(Math.pow(u, 3) / denom, 8));
  const sinT = Math.sin(thetaI) / 1.48;
  return sinT >= 1 ? Math.sin(thetaI) : Math.sin(thetaI - Math.asin(sinT));
}

function buildPhiTable(bevelPx: number): Float32Array {
  const n = Math.max(1, Math.ceil(bevelPx));
  const phi = new Float32Array(n + 1);
  for (let d = 1; d <= n; d++) {
    phi[d] = phi[d - 1] + bendFromDepth(d / n);
  }
  return phi;
}

function samplePhi(phi: Float32Array, depth: number): number {
  const max = phi.length - 1;
  if (depth <= 0) return phi[0];
  if (depth >= max) return phi[max];
  const i = Math.floor(depth);
  const f = depth - i;
  return phi[i] * (1 - f) + phi[i + 1] * f;
}

/**
 * Generates a PNG blob URL encoding convex rim refraction normals:
 * R = horizontal bend, G = vertical bend, B = specular highlight, A = shape mask.
 * (Adapted from Snell's-law SDF displacement pattern, calibrated for VEYRA.)
 */
async function generateRefractionBlobUrl(opts: {
  width: number;
  height: number;
  radius: number;
  bevelDepth: number;
}): Promise<string> {
  // Generate at compact resolution (256px max side -> 4x faster initial encode, silky smooth normals!)
  const maxSide = 256;
  const scaleFactor = Math.min(1, maxSide / Math.max(opts.width, opts.height, 1));
  const W = Math.max(8, Math.round(opts.width * scaleFactor));
  const H = Math.max(8, Math.round(opts.height * scaleFactor));
  const halfW = W / 2;
  const halfH = H / 2;
  const r = Math.min(opts.radius * scaleFactor, halfW, halfH);
  const bevel = Math.max(2, opts.bevelDepth * scaleFactor);
  const phi = buildPhiTable(bevel);

  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const py = y - halfH + 0.5;
    for (let x = 0; x < W; x++) {
      const d = sdRoundedBox(x - halfW + 0.5, py, halfW, halfH, r);
      field[y * W + x] = d > 0 ? 0 : samplePhi(phi, Math.min(bevel, -d));
    }
  }

  const data = new Uint8ClampedArray(W * H * 4);
  const gain = 1.28;
  for (let y = 0; y < H; y++) {
    const py = y - halfH + 0.5;
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(H - 1, y + 1);
    for (let x = 0; x < W; x++) {
      const px = x - halfW + 0.5;
      const i = (y * W + x) << 2;
      const d = sdRoundedBox(px, py, halfW, halfH, r);
      if (d > 0) {
        data[i] = data[i + 1] = data[i + 2] = 128;
        data[i + 3] = 0;
        continue;
      }
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(W - 1, x + 1);
      const dPhiX = (field[y * W + x1] - field[y * W + x0]) / (x1 - x0 || 1);
      const dPhiY = (field[y1 * W + x] - field[y0 * W + x]) / (y1 - y0 || 1);
      const dx = Math.max(-1, Math.min(1, dPhiX * gain));
      const dy = Math.max(-1, Math.min(1, dPhiY * gain));

      data[i] = Math.round(128 + dx * 127);
      data[i + 1] = Math.round(128 + dy * 127);
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");
  ctx.putImageData(new ImageData(data, W, H), 0, 0);

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("Refraction map encode failed");
  return URL.createObjectURL(blob);
}

const PRESET_CLASS: Record<GlassPreset, string> = {
  teal: "veyra-glass-teal",
  "teal-strong": "veyra-glass-teal-strong",
  ivory: "veyra-glass-ivory",
  adaptive: "veyra-glass-adaptive",
  "adaptive-ivory": "veyra-glass-adaptive-ivory",
};

/**
 * VEYRA V2 Optical Liquid Glass Container:
 * - On Chromium desktop (with transparency allowed), renders a real Snell's-law
 *   SDF `<feDisplacementMap>` optical refraction layer BEHIND content.
 * - Text/controls sit in a crisp sibling layer above the backdrop so text never blurs.
 * - Gracefully falls back to layered Fresnel rim + blur + specular sheen on Safari/Firefox/mobile.
 */
export function GlassSurface({
  preset = "teal",
  radius = 28,
  bevelDepth = 20,
  refractScale = 28,
  aberration = 2.4,
  specular = true,
  lightweight = false,
  className = "",
  children,
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: GlassSurfaceProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [canRefract, setCanRefract] = useState(false);
  const [filterSpec, setFilterSpec] = useState<{ id: string; svg: string } | null>(null);

  useEffect(() => {
    if (lightweight || refractScale <= 0) {
      setCanRefract(false);
      return;
    }
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    setCanRefract(
      isDesktop && !prefersReducedTransparency() && !isSafariLike() && supportsUrlBackdropFilter()
    );
  }, [lightweight, refractScale]);

  useEffect(() => {
    if (!canRefract || !rootRef.current) return;
    const el = rootRef.current;
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const box = entry.borderBoxSize?.[0];
      const w = Math.max(1, Math.round(box?.inlineSize ?? entry.contentRect.width));
      const h = Math.max(1, Math.round(box?.blockSize ?? entry.contentRect.height));
      setSize((prev) => (Math.abs(prev.w - w) > 8 || Math.abs(prev.h - h) > 8 ? { w, h } : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [canRefract]);

  useEffect(() => {
    if (!canRefract || size.w < 24 || size.h < 24) return;
    let cancelled = false;
    void (async () => {
      try {
        const url = await generateRefractionBlobUrl({
          width: size.w,
          height: size.h,
          radius: Math.min(radius, size.w / 2, size.h / 2),
          bevelDepth: Math.min(bevelDepth, Math.min(size.w, size.h) / 2),
        });
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = url;
        });
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = url;

        const id = `vlg-${uid}-${size.w}x${size.h}`;
        const pad = Math.ceil(refractScale + aberration + 4);
        const px = (pad / Math.max(1, size.w)) * 100;
        const py = (pad / Math.max(1, size.h)) * 100;
        const region = `x="-${px.toFixed(2)}%" y="-${py.toFixed(2)}%" width="${(100 + 2 * px).toFixed(2)}%" height="${(100 + 2 * py).toFixed(2)}%"`;
        const disp = (s: number, res: string) =>
          `<feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${res}"/>`;

        const body =
          aberration > 0.2
            ? `${disp(refractScale + aberration, "dR")}
              <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
              ${disp(refractScale, "dG")}
              <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
              ${disp(Math.max(0, refractScale - aberration), "dB")}
              <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
              <feBlend in="r" in2="g" mode="screen" result="rg"/>
              <feBlend in="rg" in2="b" mode="screen" result="rgb"/>`
            : disp(refractScale, "rgb");

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${id}" color-interpolation-filters="sRGB" ${region}><feImage href="${url}" xlink:href="${url}" x="0" y="0" width="${size.w}" height="${size.h}" result="map" preserveAspectRatio="none"/>${body}<feGaussianBlur in="rgb" stdDeviation="0.45"/></filter></svg>`;
        setFilterSpec({ id, svg });
      } catch {
        // Silent graceful fallback to CSS Fresnel glass
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canRefract, size.w, size.h, radius, bevelDepth, refractScale, aberration, uid]);

  useEffect(
    () => () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    },
    []
  );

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

  const isIvory = preset === "ivory" || preset === "adaptive-ivory";

  return (
    <div
      ref={rootRef}
      data-refract={canRefract && filterSpec ? "true" : "false"}
      data-glass-preset={preset}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        borderRadius: radius >= 999 ? "9999px" : `${radius}px`,
        ...style,
      }}
      className={`veyra-glass-shell ${PRESET_CLASS[preset]} ${className}`}
      {...rest}
    >
      {/* Dedicated Snell's-law refraction backdrop layer (behind text, never warps copy!) */}
      {canRefract && filterSpec && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-0 overflow-hidden"
            dangerouslySetInnerHTML={{ __html: filterSpec.svg }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              borderRadius: "inherit",
              backdropFilter: `url(#${filterSpec.id}) blur(14px) saturate(1.42)`,
              WebkitBackdropFilter: `url(#${filterSpec.id}) blur(14px) saturate(1.42)`,
            }}
          />
        </>
      )}

      {/* Directional Fresnel bezel highlight ring */}
      <span
        aria-hidden="true"
        className="veyra-glass-refract-ring"
        style={
          isIvory
            ? {
                background:
                  "linear-gradient(145deg, rgba(255,255,255,0.88) 0%, rgba(31,74,90,0.12) 55%, rgba(201,169,107,0.28) 100%)",
              }
            : undefined
        }
      />

      {/* Pointer-tracked optical highlight sheen */}
      {specular && <span aria-hidden="true" className="veyra-glass-specular" />}

      {/* Crisp sibling content layer (100% readable, zero displacement) */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
