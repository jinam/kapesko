import { createI18n, type Locale } from "./index.ts";
import commonCs from "./translations/cs/common.json" with { type: "json" };
import clientCs from "./translations/cs/client.json" with { type: "json" };

const resources = {
  cs: { common: commonCs, client: clientCs },
} satisfies Record<Locale, { common: typeof commonCs; client: typeof clientCs }>;

export function createClientI18n(locale: Locale) {
  return createI18n(locale, resources);
}
