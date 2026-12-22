import { createI18n, type Locale } from "./index.ts";
import backend from "./translations/cs/backend.json" with { type: "json" };

const resources = { cs: { backend } } satisfies Record<Locale, { backend: typeof backend }>;

export function backendMessages(locale: Locale) {
  return createI18n(locale, resources).getFixedT(locale, "backend");
}
