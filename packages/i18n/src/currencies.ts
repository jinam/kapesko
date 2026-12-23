import { locales, type Locale } from "./locales.ts";

export function familyOffer(lang: Locale) {
  const price = new Intl.NumberFormat(locales[lang].intl, {
    style: "currency", currency: "CZK", minimumFractionDigits: 0,
  }).format(99);
  return { days: 90, price };
}
