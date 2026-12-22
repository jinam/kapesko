import { paths } from "@kapesko/utils";
import type { ReactNode } from "react";
import { AuthPage } from "./AuthPage";
import { defaultLocale, locales, type Currency, type Locale } from "@kapesko/i18n";
import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { Privacy } from "./Privacy";
import { Homepage } from "./Homepage";
import { homes, homePaths } from "./home";

const origin = "https://kapesko.com";

export function render(template: string) {
  function regional(path: string, lang: Locale, metadata: string, content: (currency: Currency) => ReactNode) {
    return (["USD", "CZK"] as const).map(currency => {
      const body = renderToString(content(currency));
      return {
        path: currency === "CZK" ? "/_czk" + path : path,
        html: template
          .replace('lang="cs"', `lang="${lang}"`)
          .replace('id="root"', `id="root" data-currency="${currency}"`)
          .replace("<!-- metadata -->", () => metadata)
          .replace("<!-- homepage -->", () => body),
      };
    });
  }

  const pages = homes.flatMap((home) => {
    const i18n = createWebsiteI18n(home.lang);
    const title = i18n.t("website:homepage.title");
    const description = i18n.t("website:homepage.description");
    const image = `${origin}/share-${home.lang}.jpg`;
    const metadata = renderToStaticMarkup(
      <>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Kapesko" />
        <meta property="og:locale" content={locales[home.lang].intl.replace("-", "_")} />
        <meta property="og:url" content={origin + home.path} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={title} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={image} />
        <link rel="canonical" href={origin + home.path} />
        {homes.map(({ lang, path }) => (
          <link key={lang} rel="alternate" hrefLang={lang} href={origin + path} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={origin + homePaths[defaultLocale]} />
      </>,
    );
    return regional(home.path, home.lang, metadata, currency =>
      <I18nextProvider i18n={i18n}>
        <Homepage home={home} currency={currency} />
      </I18nextProvider>,
    );
  });
  const i18n = createWebsiteI18n(defaultLocale);
  const title = renderToStaticMarkup(<title>{i18n.t("website:privacy.title")}</title>);
  const privacy = renderToString(<I18nextProvider i18n={i18n}><Privacy /></I18nextProvider>);
  pages.push({
    path: paths.privacy,
    html: template.replace("<!-- metadata -->", () => title).replace("<!-- homepage -->", () => privacy),
  });
  for (const path of [paths.login, paths.register]) {
    const registering = path === paths.register;
    const metadata = renderToStaticMarkup(<title>{i18n.t(registering ? "client:registerTitle" : "client:loginTitle")}</title>);
    pages.push(...regional(path, defaultLocale, metadata, currency =>
      <I18nextProvider i18n={i18n}>
        <AuthPage lang={defaultLocale} currency={currency} registering={registering} />
      </I18nextProvider>,
    ));
  }
  return pages;
}
