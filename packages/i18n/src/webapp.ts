import { createI18n, type Locale } from "./index.ts";
import commonEn from "./translations/en/common.json" with { type: "json" };
import commonCs from "./translations/cs/common.json" with { type: "json" };
import webappEn from "./translations/en/webapp.json" with { type: "json" };
import webappCs from "./translations/cs/webapp.json" with { type: "json" };

const resources = {
  en: { common: commonEn, webapp: webappEn },
  cs: { common: commonCs, webapp: webappCs },
} satisfies Record<Locale, { common: typeof commonEn; webapp: typeof webappEn }>;

export function createWebappI18n(locale: Locale) {
  return createI18n(locale, resources);
}
