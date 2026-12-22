import { createInstance, type Resource } from "i18next";
import { defaultLocale, supportedLocales, type Locale } from "./locales.ts";
import type common from "./translations/en/common.json";
import type webapp from "./translations/en/webapp.json";
import type website from "./translations/en/website.json";

export * from "./locales.ts";
export * from "./format.ts";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: { common: typeof common; website: typeof website; webapp: typeof webapp };
  }
}

// Bundled resources allow synchronous rendering without sharing language state.
export function createI18n(locale: Locale, resources: Resource) {
  const instance = createInstance();
  void instance.init({
    resources,
    lng: locale,
    supportedLngs: [...supportedLocales],
    fallbackLng: defaultLocale,
    defaultNS: "common",
    ns: Object.keys(resources[defaultLocale]),
    initAsync: false,
    interpolation: { escapeValue: false },
  });
  return instance;
}
