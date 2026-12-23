import { createInstance, type Resource } from "i18next";
import { defaultLocale, supportedLocales, type Locale } from "./locales.ts";
import type common from "./translations/cs/common.json";
import type website from "./translations/cs/website.json";

export * from "./locales.ts";
export * from "./currencies.ts";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: { common: typeof common; website: typeof website };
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
