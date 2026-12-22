import { defaultLocale, locales, supportedLocales, type Locale } from "@kapesko/i18n";

export const homePaths = {
  en: "/",
  cs: "/cz/",
} as const satisfies Record<Locale, string>;

function homeFor(lang: Locale) {
  return { lang, path: homePaths[lang], label: locales[lang].name };
}

export const homes = supportedLocales.map(homeFor);
export type Home = ReturnType<typeof homeFor>;

export function resolveHome(pathname: string): Home {
  const path = pathname.replace(/\/?(index\.html)?$/, "/");
  return homes.find((page) => page.path === path) ?? homeFor(defaultLocale);
}
