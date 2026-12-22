import { createI18n, type Locale } from "./index.ts";
import commonEn from "./translations/en/common.json" with { type: "json" };
import commonCs from "./translations/cs/common.json" with { type: "json" };
import websiteEn from "./translations/en/website.json" with { type: "json" };
import websiteCs from "./translations/cs/website.json" with { type: "json" };

const resources = {
  en: { common: commonEn, website: websiteEn },
  cs: { common: commonCs, website: websiteCs },
} satisfies Record<Locale, { common: typeof commonEn; website: typeof websiteEn }>;

export function createWebsiteI18n(locale: Locale) {
  return createI18n(locale, resources);
}
