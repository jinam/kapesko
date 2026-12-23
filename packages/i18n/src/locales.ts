export const locales = {
  cs: { name: "Čeština", intl: "cs-CZ" },
} as const;

export type Locale = keyof typeof locales;
export const defaultLocale = "cs" satisfies Locale;
export const supportedLocales: readonly Locale[] = Object.keys(locales) as Locale[];
