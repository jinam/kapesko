import { locales, type Locale } from "./locales.ts";

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locales[locale].intl).format(value);
}

export function formatMoney(amount: number, currency: string, locale: Locale) {
  return new Intl.NumberFormat(locales[locale].intl, { style: "currency", currency }).format(amount);
}

export function formatPercent(fraction: number, locale: Locale) {
  return new Intl.NumberFormat(locales[locale].intl, {
    style: "percent", maximumFractionDigits: 2,
  }).format(fraction);
}

export function formatDate(date: Date, locale: Locale, timeZone: string) {
  return new Intl.DateTimeFormat(locales[locale].intl, { dateStyle: "medium", timeZone }).format(date);
}
