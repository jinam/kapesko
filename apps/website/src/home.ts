import { paths } from "@kapesko/utils";
import { defaultLocale, supportedLocales, type Locale } from "@kapesko/i18n";

export const homePaths = {
  cs: paths.home,
} as const satisfies Record<Locale, string>;

function homeFor(lang: Locale) {
  return { lang, path: homePaths[lang] };
}

export const homes = supportedLocales.map(homeFor);
export type Home = ReturnType<typeof homeFor>;

export function resolveHome(pathname: string): Home {
  const path = pathname.replace(/\/?(index\.html)?$/, "/");
  return homes.find((page) => page.path === path) ?? homeFor(defaultLocale);
}
