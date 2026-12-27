import React from "react";

/**
 * VEYRA V3 — High-Craft Instant SVG Match-Frame Fallback
 * Pure abyssal ink-blue (#071015) -> sapphire (#133443) + soaring vertical-tangent
 * gold ribbons welded into the crisp V apex + outer clear curved optical crescents.
 */
export function FallbackStage({ showEmblem = true }: { showEmblem?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#071015]"
    >
      <div
        className="absolute inset-0"
        style={{
          background: showEmblem
            ? "radial-gradient(ellipse 56% 52% at 68% 48%, rgba(19,52,67,0.72) 0%, rgba(10,24,32,0.92) 56%, #071015 100%)"
            : "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(19,52,67,0.44) 0%, rgba(9,21,28,0.94) 58%, #071015 100%)",
        }}
      />
      {showEmblem && (
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-90"
      >
        <defs>
          <linearGradient id="fb3GoldL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DCC082" stopOpacity="0" />
            <stop offset="50%" stopColor="#DCC082" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#EBE0A0" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="fb3GoldR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EBE0A0" stopOpacity="0" />
            <stop offset="50%" stopColor="#EBE0A0" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#DCC082" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="fb3Glass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#9ED5E6" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#1F4A5A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#EBE0A0" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Outer clear curved optical flank arcs */}
        <path
          d="M 835 235 C 760 390, 775 560, 895 660"
          stroke="url(#fb3Glass)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 1185 235 C 1260 390, 1245 560, 1125 660"
          stroke="url(#fb3Glass)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Soaring vertical-tangent incoming gold streams welded into V shoulders */}
        <path
          d="M 815 95 C 845 155, 875 225, 902 294"
          stroke="url(#fb3GoldL)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 1205 95 C 1175 155, 1145 225, 1118 294"
          stroke="url(#fb3GoldR)"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Sharp converged precision straight-stroke V emblem */}
        <polygon points="886,292 914,292 1011,602 990,602" fill="#DCC082" />
        <polygon points="1106,292 1134,292 1030,602 1009,602" fill="#EBE0A0" />
      </svg>
      )}
    </div>
  );
}
