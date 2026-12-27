import React from "react";

/**
 * High-craft static SVG/CSS architectural fallback displayed seamlessly when
 * WebGL is unavailable, context is lost, or reduced-motion static mode triggers.
 */
export function FallbackStage() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0E1A20]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 62% 46%, rgba(31,74,90,0.42) 0%, rgba(14,26,32,0.92) 62%, #091116 100%)",
        }}
      />
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-75"
      >
        <defs>
          <linearGradient id="fbGoldA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C9A96B" stopOpacity="0" />
            <stop offset="65%" stopColor="#C9A96B" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#EBE0A0" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="fbGoldB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EBE0A0" stopOpacity="0" />
            <stop offset="65%" stopColor="#EBE0A0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C9A96B" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="fbTeal" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1F4A5A" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#3B778C" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F4EFE3" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Surrounding teal/ivory architectural arc */}
        <path
          d="M-120 740 Q 420 260, 960 490 T 1580 180"
          stroke="url(#fbTeal)"
          strokeWidth="2"
        />
        <ellipse
          cx="960"
          cy="430"
          rx="270"
          ry="270"
          stroke="#1F4A5A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        {/* Two converging golden paths */}
        <path
          d="M 460 -40 Q 720 340, 960 660"
          stroke="url(#fbGoldA)"
          strokeWidth="2.5"
        />
        <path
          d="M 1420 -40 Q 1160 340, 960 660"
          stroke="url(#fbGoldB)"
          strokeWidth="2"
        />
        {/* Crisp minimal V strokes */}
        <polygon points="885,305 901,305 960,515 948,515" fill="#C9A96B" fillOpacity="0.85" />
        <polygon points="1019,305 1035,305 972,515 960,515" fill="#EBE0A0" fillOpacity="0.9" />
      </svg>
    </div>
  );
}
