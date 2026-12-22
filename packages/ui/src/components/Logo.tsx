import * as React from "react";
import { colors, darkColors } from "@kapesko/theme";

// One tapered contour, reflected around the centre of the 285 × 235 mark.
const ear = `M91 233
  C58 194 0 145 0 58
  C0 38 3 19 8 6
  C10 0.8 14 -1.5 20 1.5
  C75 29 128.5 94 128.5 172
  C128.5 187 127.5 200 125.5 210
  C124.3 216 117.5 217 117 210
  C113 154 106 78 24 27
  C22.8 26.25 21.8 26.6 21.5 28
  C19.5 37.33 18.5 47 18.5 57
  C18.5 150 89 181 98 229
  C99.125 235 94.3 236.9 91 233 Z`;

// A wider silhouette keeps the ears distinct at 16px.
const faviconEar = "M98 234C29 183 -11 99 5 15Q8 -4 23 5C94 43 139 126 124 220C105 154 86 110 42 65C43 123 75 169 98 234Z";

type SymbolProps = React.ComponentPropsWithoutRef<"svg"> & {
  variant?: "symbol" | "favicon";
};

export function LogoSymbol({ variant = "symbol", ...props }: SymbolProps) {
  const icon = variant === "favicon";
  const contour = icon ? faviconEar : ear;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={icon ? "-47 -72 379 379" : "0 0 285 235"}
      fill="currentColor"
      shapeRendering="geometricPrecision"
      role="img"
      aria-label="Kapesko"
      {...props}
    >
      {icon && (
        <>
          <style>{`svg:root { color: ${colors.primaryForeground}; --tile: ${colors.primary}; }
            @media (prefers-color-scheme: dark) {
              svg:root { color: ${darkColors.primaryForeground}; --tile: ${darkColors.primary}; }
            }`}</style>
          <rect x="-47" y="-72" width="379" height="379" rx="92" fill="var(--tile)" />
        </>
      )}
      <path d={contour} />
      <path d={contour} transform="translate(285 0) scale(-1 1)" />
    </svg>
  );
}

export function Logo({ style, ...props }: React.ComponentPropsWithoutRef<"span">) {
  return (
    <span
      {...props}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.25em",
        fontFamily: "var(--font-sans)",
        fontWeight: "var(--font-weight-logo)",
        letterSpacing: "-0.015em",
        lineHeight: 1,
        ...style,
      }}
    >
      <LogoSymbol aria-hidden="true" width="1.25em" />
      Kapesko
    </span>
  );
}
