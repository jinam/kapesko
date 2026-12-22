import { homes, type Home } from "./home";

export function Homepage({ home }: { home: Home }) {
  return (
    <>
      <header className="wrap flex items-center justify-between">
        <a className="brand flex items-center gap-2" href={home.path}>
          <img width="42" height="42" src="/mark.svg" alt="" />Kapesko
        </a>
        <nav className="flex items-center" aria-label={home.navigation}>
          <a className="hidden sm:block" href="#how">{home.how}</a>
          <a className="hidden sm:block" href="#faq">{home.faq}</a>
          <div className="languages flex" role="group" aria-label={home.language}>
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
            <h1>{home.heading} <span className="block text-primary">{home.highlight}</span></h1>
            <p>{home.intro}</p>
            <a className="action inline-flex items-center gap-4 rounded-full bg-primary text-primary-foreground" href="#how">
              {home.action}
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 3v14m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
          <img width="580" height="480" src="/pig.svg" alt="" />
        </section>
        <section id="how">
          <div className="wrap">
            <h2>{home.how}</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {home.steps.map(([title, detail], index) => (
                <li key={title}>
                  <span className="number" aria-hidden="true">{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="wrap" id="faq">
          <h2>{home.questions}</h2>
          {home.answers.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </main>
    </>
  );
}
