export { colors, darkColors, type Colors } from "./colors.ts";

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const radius = { sm: 8, md: 10, lg: 12, xl: 16, xxl: 20 } as const;

export const fontFamily = "Outfit";

export const fontWeight = {
  body: 400,
  button: 600,
  amount: 700,
  heading: 800,
  logo: 900,
} as const;

export const fontSize = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, xxl: 24 } as const;
