import { locales, type Locale } from "@kapesko/i18n";

const annualPrices = { CZK: 99, USD: 4.99 } as const;
export type Currency = keyof typeof annualPrices;

export function familyOffer(lang: Locale, currency: Currency) {
  const price = new Intl.NumberFormat(locales[lang].intl, {
    style: "currency", currency, minimumFractionDigits: 0,
  }).format(annualPrices[currency]);
  return { days: 90, price, currency };
}
