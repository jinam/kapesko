import { defaultLocale } from "@kapesko/i18n";
import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { Homepage } from "./Homepage";
import { homes, homePaths } from "./home";

const origin = "https://kapesko.com";

export function render(template: string) {
  return homes.map((home) => {
    const i18n = createWebsiteI18n(home.lang);
    const metadata = renderToStaticMarkup(
      <>
        <title>{i18n.t("website:homepage.title")}</title>
        <meta name="description" content={i18n.t("website:homepage.description")} />
        <link rel="canonical" href={origin + home.path} />
        {homes.map(({ lang, path }) => (
          <link key={lang} rel="alternate" hrefLang={lang} href={origin + path} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={origin + homePaths[defaultLocale]} />
      </>,
    );
    const content = renderToString(
      <I18nextProvider i18n={i18n}>
        <Homepage home={home} />
      </I18nextProvider>,
    );
    return {
      path: home.path,
      html: template
        .replace('lang="en"', `lang="${home.lang}"`)
        .replace("<!-- metadata -->", () => metadata)
        .replace("<!-- homepage -->", () => content),
    };
  });
}
