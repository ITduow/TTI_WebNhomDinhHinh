import React from "react";

interface TtiLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function TtiLogo({ variant = "light", className = "h-10 w-auto" }: TtiLogoProps) {
  const isDark = variant === "dark";
  const gradId = isDark ? "ttiBlueGradDark" : "ttiBlueGradLight";
  const arcGradId = isDark ? "ttiSteelArcDark" : "ttiSteelArcLight";

  return (
    <svg
      viewBox="0 0 210 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TTI Industrial"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? "#5CB8FF" : "#0A6ED1"} />
          <stop offset="52%" stopColor={isDark ? "#0A6ED1" : "#004C97"} />
          <stop offset="100%" stopColor={isDark ? "#004C97" : "#002F6C"} />
        </linearGradient>
        <linearGradient id={arcGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isDark ? "#94A3B8" : "#3F4756"} />
          <stop offset="50%" stopColor={isDark ? "#E2E8F0" : "#647082"} />
          <stop offset="100%" stopColor={isDark ? "#94A3B8" : "#2D3542"} />
        </linearGradient>
      </defs>

      {/* Bold Italic TTI Letterforms matching TTI INDUSTRIAL Brand Logo */}
      <g transform="skewX(-12) translate(16, 0)">
        {/* First T */}
        <path
          d="M24 10 H80 L77 21 H57 L48 53 H33 L42 21 H21 Z"
          fill={`url(#${gradId})`}
        />
        {/* Second T */}
        <path
          d="M84 10 H140 L137 21 H117 L108 53 H93 L102 21 H81 Z"
          fill={`url(#${gradId})`}
        />
        {/* I */}
        <path
          d="M145 10 H161 L149 53 H133 Z"
          fill={`url(#${gradId})`}
        />
      </g>

      {/* Inner TTI Blue Orbital Arc */}
      <path
        d="M36 45 C14 55 34 67 104 63 C162 59 194 45 178 33 C188 43 158 54 104 58 C48 62 24 53 36 45 Z"
        fill={isDark ? "#38BDF8" : "#0066C0"}
      />

      {/* Outer Metallic Steel Orbital Arc */}
      <path
        d="M28 42 C2 55 28 71 104 67 C174 63 206 44 182 30 C197 43 166 58 104 62 C38 66 14 54 28 42 Z"
        fill={`url(#${arcGradId})`}
      />

      {/* INDUSTRIAL Subtitle */}
      <text
        x="105"
        y="79"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans', sans-serif"
        fontWeight="700"
        fontSize="11.5"
        letterSpacing="4.6"
        fill={isDark ? "#CBD5E1" : "#475569"}
      >
        INDUSTRIAL
      </text>
    </svg>
  );
}
