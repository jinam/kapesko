export const locales = {
  en: { name: "English", intl: "en-US" },
  cs: { name: "Čeština", intl: "cs-CZ" },
} as const;

export type Locale = keyof typeof locales;
export const defaultLocale = "en" satisfies Locale;
export const supportedLocales: readonly Locale[] = Object.keys(locales) as Locale[];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(locales, value);
}
