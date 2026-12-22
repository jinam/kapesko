import { createI18n, type Locale } from "./index.ts";
import commonCs from "./translations/cs/common.json" with { type: "json" };
import webappCs from "./translations/cs/webapp.json" with { type: "json" };

const resources = {
  cs: { common: commonCs, webapp: webappCs },
} satisfies Record<Locale, { common: typeof commonCs; webapp: typeof webappCs }>;

export function createWebappI18n(locale: Locale) {
  return createI18n(locale, resources);
}
