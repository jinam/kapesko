import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { Homepage } from "./Homepage";
import { homes } from "./home";

const origin = "https://kapesko.com";

export function render(template: string) {
  return homes.map((home) => {
    const metadata = renderToStaticMarkup(
      <>
        <title>{home.title}</title>
        <meta name="description" content={home.description} />
        <link rel="canonical" href={origin + home.path} />
        {homes.map(({ lang, path }) => (
          <link key={lang} rel="alternate" hrefLang={lang} href={origin + path} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={origin + "/"} />
      </>,
    );
    const content = renderToString(<Homepage home={home} />);
    return {
      path: home.path,
      html: template
        .replace('lang="en"', `lang="${home.lang}"`)
        .replace("<!-- metadata -->", () => metadata)
        .replace("<!-- homepage -->", () => content),
    };
  });
}
