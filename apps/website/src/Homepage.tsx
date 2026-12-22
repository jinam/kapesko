import { useTranslation } from "@kapesko/i18n/react";
import { homes, type Home } from "./home";

export function Homepage({ home }: { home: Home }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const { t: common } = useTranslation("common");

  return (
    <>
      <header className="wrap flex items-center justify-between">
        <a className="brand flex items-center gap-2" href={home.path}>
          <img width="42" height="42" src="/mark.svg" alt="" />Kapesko
        </a>
        <nav className="flex items-center" aria-label={common("navigation")}>
          <a className="hidden sm:block" href="#how">{t("how")}</a>
          <a className="hidden sm:block" href="#faq">{t("faq")}</a>
          <div className="languages flex" role="group" aria-label={common("language")}>
            {homes.map(({ lang, path, label }) => (
              <a key={lang} href={path} hrefLang={lang} lang={lang} aria-label={label}
                aria-current={lang === home.lang ? "page" : undefined}>
                {lang.toUpperCase()}
              </a>
            ))}
          </div>
        </nav>
      </header>
      <main>
        <section className="wrap hero grid items-center">
          <div>
            <h1>{t("heading")} <span className="block text-primary">{t("highlight")}</span></h1>
            <p>{t("intro")}</p>
            <a className="action inline-flex items-center gap-4 rounded-full bg-primary text-primary-foreground" href="#how">
              {t("action")}
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 3v14m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
          <img width="580" height="480" src="/pig.svg" alt="" />
        </section>
        <section id="how">
          <div className="wrap">
            <h2>{t("how")}</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {(["bank", "allowance", "savings"] as const).map((step, index) => (
                <li key={step}>
                  <span className="number" aria-hidden="true">{index + 1}</span>
                  <h3>{t(`steps.${step}.title`)}</h3>
                  <p>{t(`steps.${step}.detail`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="wrap" id="faq">
          <h2>{t("questions")}</h2>
          {(["money", "accounts"] as const).map((item) => (
            <details key={item}>
              <summary>{t(`answers.${item}.question`)}</summary>
              <p>{t(`answers.${item}.answer`)}</p>
            </details>
          ))}
        </section>
      </main>
    </>
  );
}
