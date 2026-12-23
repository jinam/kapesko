import { createI18n, type Locale } from "./index.ts";
import commonCs from "./translations/cs/common.json" with { type: "json" };
import websiteCs from "./translations/cs/website.json" with { type: "json" };

const resources = {
  cs: { common: commonCs, website: websiteCs },
} satisfies Record<Locale, { common: typeof commonCs; website: typeof websiteCs }>;

export function createWebsiteI18n(locale: Locale) {
  return createI18n(locale, resources);
}
