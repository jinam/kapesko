import { defaultLocale, locales } from "@kapesko/i18n";
import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { paths } from "@kapesko/utils";
import type { ReactNode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { ErrorPage } from "./pages/ErrorPage";
import { pages } from "./routes";

const origin = "https://kapesko.com";

function homeMetadata(title: string, description: string) {
  const image = `${origin}/share-${defaultLocale}.jpg`;
  const url = origin + paths.home;
  return (
    <>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Kapesko" />
      <meta property="og:locale" content={locales[defaultLocale].intl.replace("-", "_")} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
      <link rel="alternate" hrefLang={defaultLocale} href={url} />
      <link rel="alternate" hrefLang="x-default" href={url} />
    </>
  );
}

export function render(template: string) {
  const i18n = createWebsiteI18n(defaultLocale);
  function html(source: string, head: ReactNode, content: ReactNode) {
    return source
      .replace("<!-- metadata -->", () => renderToStaticMarkup(head))
      .replace("<!-- content -->", () => renderToString(
        <I18nextProvider i18n={i18n}>{content}</I18nextProvider>,
      ));
  }

  const documents = pages.map(({ path, title, Component }) => {
    const name = i18n.t(title);
    const head = (
      <>
        <title>{name}</title>
        <link rel="canonical" href={origin + path} />
        {path === paths.home && homeMetadata(name, i18n.t("website:homepage.description"))}
      </>
    );
    return { path, html: html(template, head, <Component />) };
  });

  // Error pages can be served at any URL and must not hydrate as the requested page.
  const staticTemplate = template.replace(/<script type="module"[^>]*><\/script>/g, "");
  const errors = ([404, 500] as const).map(status => {
    const head = <><title>{i18n.t(`website:errors.${status}.title`)}</title><meta name="robots" content="noindex" /></>;
    return { path: "/" + status, html: html(staticTemplate, head, <ErrorPage status={status} />) };
  });
  return [...documents, ...errors];
}
