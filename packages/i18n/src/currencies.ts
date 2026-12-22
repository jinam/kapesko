import { locales, type Locale } from "./locales.ts";

export const annualPrices = { CZK: 9900, USD: 499 } as const;
export type Currency = keyof typeof annualPrices;

export function familyOffer(lang: Locale, currency: Currency) {
  const price = new Intl.NumberFormat(locales[lang].intl, {
    style: "currency", currency, minimumFractionDigits: 0,
  }).format(annualPrices[currency] / 100);
  return { days: 90, price, currency };
}
