"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { VEYRA_COLORS } from "@/design/tokens";

interface BrandLogoProps {
  height?: number;
  /** Optional responsive CSS length (e.g. "clamp(26px, 3vw, 42px)") for crisp scaling without transforms */
  responsiveHeight?: string;
  tone?: "dark" | "light";
  showTagline?: boolean;
  showV?: boolean;
  vRevealed?: boolean;
  /** Shifts horizontally so the exact center of the glyph "Y" aligns with parent's center axis */
  centerOnY?: boolean;
  className?: string;
  letterReveal?: boolean;
  revealedCount?: number;
}

/**
 * Exact VEYRA wordmark specification (PDF p.5, DEC-001 & DEC-002 approved):
 * - V: two straight precision strokes in #C9A96B and #EBE0A0 (or Teal + Gold on ivory)
 * - EYRA: thin, widely spaced Jost in #F4EFE3 (or #0E1A20 on light)
 */
export function BrandLogo({
  height = 24,
  responsiveHeight,
  tone = "dark",
  showTagline = false,
  showV = true,
  vRevealed = true,
  centerOnY = false,
  className = "",
  letterReveal = false,
  revealedCount = 4,
}: BrandLogoProps) {
  const strokeLeft = tone === "dark" ? VEYRA_COLORS.gold : VEYRA_COLORS.teal;
  const strokeRight = tone === "dark" ? VEYRA_COLORS.goldLight : VEYRA_COLORS.gold;
  const wordColor = tone === "dark" ? VEYRA_COLORS.ivory : VEYRA_COLORS.ink;
  const subColor = tone === "dark" ? VEYRA_COLORS.ivoryMuted : "#2E4D59";
  const letters = ["E", "Y", "R", "A"];
  const isVVisible = !letterReveal || vRevealed;
  const hExpr = responsiveHeight ?? `${height}px`;
  const rowRef = useRef<HTMLSpanElement>(null);
  const yRef = useRef<HTMLSpanElement>(null);
  const [yShiftPx, setYShiftPx] = useState(0);

  useLayoutEffect(() => {
    if (!centerOnY || !rowRef.current || !yRef.current) {
      setYShiftPx(0);
      return;
    }
    const measure = () => {
      const row = rowRef.current;
      const yEl = yRef.current;
      if (!row || !yEl) return;
      const r = row.getBoundingClientRect();
      const y = yEl.getBoundingClientRect();
      if (r.width === 0) return;
      // Note: strip any visual margin/tracking after Y itself so glyph center is exact
      const glyphW = y.width - (parseFloat(getComputedStyle(yEl).letterSpacing) || 0);
      const yCenter = y.left + glyphW / 2 - r.left;
      setYShiftPx(Number((r.width / 2 - yCenter).toFixed(2)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(rowRef.current);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [centerOnY, hExpr]);

  return (
    <span
      className={`inline-flex flex-col items-center select-none whitespace-nowrap ${className}`}
      style={{
        ["--bl-h" as string]: hExpr,
        transform: centerOnY && yShiftPx !== 0 ? `translateX(${yShiftPx}px)` : undefined,
      }}
    >
      <span
        ref={rowRef}
        className="inline-flex items-center"
        style={{ gap: "calc(var(--bl-h) * 0.28)" }}
      >
        {showV && (
          <svg
            viewBox="0 0 36 40"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-[transform,opacity] duration-500"
            style={{
              width: "calc(var(--bl-h) * 0.92)",
              height: "var(--bl-h)",
              opacity: isVVisible ? 1 : 0,
              transform: isVVisible ? "translateY(0) scale(1)" : "translateY(10px) scale(0.94)",
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Left straight stroke: Primary Gold #C9A96B */}
            <polygon points="1,2 7.2,2 19.2,38 15.2,38" fill={strokeLeft} />
            {/* Right straight stroke: Light Gold #EBE0A0 */}
            <polygon points="28.8,2 35,2 20.6,38 16.6,38" fill={strokeRight} />
          </svg>
        )}
        <span
          className="inline-flex items-center font-light uppercase leading-none"
          style={{
            fontFamily: "var(--font-wordmark)",
            fontSize: "calc(var(--bl-h) * 0.82)",
            color: wordColor,
          }}
        >
          {letters.map((ch, idx) => {
            const visible = !letterReveal || idx < revealedCount;
            return (
              <span
                key={ch}
                ref={ch === "Y" ? yRef : undefined}
                className="inline-block transition-[transform,opacity] duration-300"
                style={{
                  opacity: visible ? 1 : 0,
                  letterSpacing: idx < letters.length - 1 ? "0.34em" : "0",
                  transform: visible ? "translateY(0)" : "translateY(14px)",
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      </span>
      {showTagline && (
        <span
          className="mt-2 font-sans text-[11px] md:text-[12px] uppercase tracking-[0.26em] text-center"
          style={{ color: subColor }}
        >
          Where Experience Continues.
        </span>
      )}
    </span>
  );
}
