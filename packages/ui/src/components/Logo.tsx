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
  variant?: "symbol" | "favicon" | "coin";
};

function MonochromeCoin({ inverted }: { inverted: boolean }) {
  const ears = (
    <>
      <path d={faviconEar} />
      <path d={faviconEar} transform="translate(285 0) scale(-1 1)" />
    </>
  );
  if (inverted) {
    return (
      <>
        <mask id="favicon-cutout">
          <rect width="400" height="400" fill="white" />
          <g transform="translate(57.5 94)" fill="black">{ears}</g>
        </mask>
        <circle cx="200" cy="200" r="200" mask="url(#favicon-cutout)" />
      </>
    );
  }
  return (
    <>
      <circle cx="200" cy="200" r="186" fill="none" stroke="currentColor" strokeWidth="28" />
      <g transform="translate(72 105) scale(.9)">{ears}</g>
    </>
  );
}

export function LogoSymbol({ variant = "symbol", ...props }: SymbolProps) {
  const icon = variant !== "symbol";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={icon ? "0 0 400 400" : "0 0 285 235"}
      fill="currentColor"
      shapeRendering="geometricPrecision"
      role="img"
      aria-label="Kapesko"
      {...props}
    >
      {variant === "favicon" && (
        <style>{`svg:root { color: ${colors.primary}; }
          @media (prefers-color-scheme: dark) {
            svg:root { color: ${darkColors.primary}; }
          }`}</style>
      )}
      {icon ? <MonochromeCoin inverted={variant === "favicon"} /> : (
        <>
          <path d={ear} />
          <path d={ear} transform="translate(285 0) scale(-1 1)" />
        </>
      )}
    </svg>
  );
}

type LogoProps = React.ComponentPropsWithoutRef<"span"> & {
  variant?: "symbol" | "coin";
};

export function Logo({ variant, style, ...props }: LogoProps) {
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
      <LogoSymbol variant={variant} aria-hidden="true" width="1.25em" />
      Kapesko
    </span>
  );
}
