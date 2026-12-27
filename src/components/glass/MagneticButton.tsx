"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { MOTION_SPRING } from "@/lib/motion/tokens";

interface MagneticButtonProps {
  children: React.ReactNode;
  /** Maximum displacement in px (keep restrained: 4-10px) */
  maxPull?: number;
  range?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Tactile spring-loaded magnetic attraction wrapper adapted for VEYRA V2
 * primary CTAs only (inspired by Motion Primitives @ibelick/magnetic).
 * - Keeps the outer clickable hit area rock-steady
 * - Disables automatically on coarse pointers (touch) and reduced motion
 */
export function MagneticButton({
  children,
  maxPull = 8,
  range = 110,
  disabled = false,
  className = "",
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, MOTION_SPRING.magnetic);
  const springY = useSpring(y, MOTION_SPRING.magnetic);

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || isReduced) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist <= range && dist > 0.001) {
        const pull = (1 - dist / range) * maxPull;
        x.set((dx / dist) * pull);
        y.set((dy / dist) * pull);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    const onLeaveWindow = () => {
      x.set(0);
      y.set(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeaveWindow);
    };
  }, [disabled, maxPull, range, x, y]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      <motion.div style={{ x: springX, y: springY }} className="inline-block">
        {children}
      </motion.div>
    </div>
  );
}
