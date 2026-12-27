import React from "react";

/**
 * VEYRA V4 — Direction C Instant SVG Match-Frame Fallback
 * Pure abyssal ink-blue (#071015) -> sapphire (#133443) + undulating satin gold silk wings
 * wrapped by translucent smoked-sapphire blown-glass curves converging to a clean V tip.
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
            ? "radial-gradient(ellipse 56% 56% at 70% 48%, rgba(19,52,67,0.74) 0%, rgba(10,24,32,0.92) 56%, #071015 100%)"
            : "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(19,52,67,0.44) 0%, rgba(9,21,28,0.94) 58%, #071015 100%)",
        }}
      />
      {showEmblem && (
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-92"
        >
          <defs>
            <linearGradient id="fb4GoldL" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#CFAF6E" stopOpacity="0.08" />
              <stop offset="35%" stopColor="#E4C684" stopOpacity="0.95" />
              <stop offset="72%" stopColor="#F6ECC2" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#8E6C30" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="fb4GoldR" x1="85%" y1="0%" x2="15%" y2="100%">
              <stop offset="0%" stopColor="#E6D298" stopOpacity="0.08" />
              <stop offset="40%" stopColor="#F6ECC2" stopOpacity="0.92" />
              <stop offset="78%" stopColor="#CFAF6E" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#8E6C30" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="fb4Glass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BCE8F6" stopOpacity="0.40" />
              <stop offset="48%" stopColor="#0F485C" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F4E7BC" stopOpacity="0.34" />
            </linearGradient>
          </defs>

          {/* Back blown sapphire glass drapes */}
          <path
            d="M 800 35 C 770 250, 815 470, 995 725 C 895 505, 865 265, 885 45 Z"
            fill="url(#fb4Glass)"
          />
          <path
            d="M 1245 35 C 1275 250, 1230 470, 1030 725 C 1135 505, 1165 265, 1150 45 Z"
            fill="url(#fb4Glass)"
          />

          {/* Undulating satin champagne-gold silk wings */}
          <path
            d="M 820 0 C 865 180, 920 390, 1012 710 C 960 470, 940 215, 905 0 Z"
            fill="url(#fb4GoldL)"
          />
          <path
            d="M 1210 0 C 1165 180, 1110 390, 1018 710 C 1070 470, 1090 215, 1125 0 Z"
            fill="url(#fb4GoldR)"
          />

          {/* Delicate foreground glass meniscus contour strokes */}
          <path
            d="M 825 145 C 805 340, 885 520, 1015 728"
            stroke="#C4ECF7"
            strokeOpacity="0.38"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M 1205 170 C 1225 360, 1145 530, 1015 728"
            stroke="#F4E7BC"
            strokeOpacity="0.34"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
