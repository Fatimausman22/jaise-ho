import React from "react";

interface JaiseHoLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

export function JaiseHoLogo({
  variant = "dark",
  showTagline = true,
  size = "md",
}: JaiseHoLogoProps) {
  const isLight = variant === "light";
  const primaryColor = isLight ? "#FFFFFF" : "#512D45";
  const accentColor = isLight ? "#E9DCBC" : "#C9785D";
  const subColor = isLight ? "rgba(255,255,255,0.78)" : "#77716D";

  const iconSize = size === "sm" ? 30 : size === "lg" ? 44 : 36;
  const titleClass =
    size === "sm"
      ? "text-xl"
      : size === "lg"
      ? "text-3xl sm:text-4xl"
      : "text-2xl sm:text-[26px]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Bespoke Jaise Ho Hanger-Arch & JH Monogram Emblem */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="41"
          height="41"
          rx="12"
          stroke={primaryColor}
          strokeOpacity={isLight ? "0.45" : "0.22"}
          strokeWidth="1.5"
        />
        {/* Brass/Terracotta Hanger Hook */}
        <path
          d="M22 9.5C22 8.1 23.1 7 24.5 7C25.9 7 27 8.1 27 9.5C27 10.7 26.1 11.6 24.8 12L22 13.2V15.5"
          stroke={accentColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Curved Boutique Drape / Hanger Shoulders */}
        <path
          d="M10.5 22.5L22 15.5L33.5 22.5"
          stroke={primaryColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Flowing Inclusive Silhouette Arc + JH Monogram */}
        <path
          d="M14 25.5C16.8 29.8 27.2 29.8 30 25.5"
          stroke={accentColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <text
          x="22"
          y="36.2"
          textAnchor="middle"
          fill={primaryColor}
          fontSize="8.2"
          fontWeight="600"
          letterSpacing="2.2"
          fontFamily="Georgia, serif"
        >
          JH
        </text>
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial font-semibold tracking-tight ${titleClass}`}
          style={{ color: primaryColor }}
        >
          Jaise Ho
        </span>
        {showTagline && (
          <span
            className="mt-1 hidden text-[9.5px] font-medium uppercase tracking-[0.22em] sm:block"
            style={{ color: subColor }}
          >
            Style, in every size
          </span>
        )}
      </span>
    </span>
  );
}
