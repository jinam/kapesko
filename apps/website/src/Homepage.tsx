import { useTranslation } from "@kapesko/i18n/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kapesko/ui";
import { Footer, Header } from "./Navigation";
import { Signup } from "./Signup";
import { Pricing } from "./Pricing";
import { defaultLocale, familyOffer } from "@kapesko/i18n";

const lessons = [
  { key: "value", icon: <><circle cx="12" cy="12" r="9" /><path d="M9 8v8m6-8-5 4 5 4" /></> },
  { key: "interest", icon: <path d="M3 18l7-7 4 4 7-9m-6 0h6v6" /> },
  { key: "goal", icon: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></> },
  { key: "mistakes", icon: <path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8.5 12l2.5 2.5 5-5" /> },
] as const;

function MascotHalo({ learning = false }: { learning?: boolean }) {
  const id = learning ? "reading-halo" : "coin-halo";
  const accent = learning ? "var(--primary)" : "var(--secondary)";
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 480 480" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={learning ? "var(--secondary)" : "var(--primary-subtle)"} stopOpacity={learning ? .12 : 1} />
          <stop offset="1" stopColor={learning ? "var(--secondary)" : "var(--primary)"} stopOpacity=".32" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="248" r="177" fill={`url(#${id})`} />
      <g fill="none" strokeLinecap="round">
        <circle cx="240" cy="248" r="164" stroke={learning ? "var(--secondary-subtle)" : "var(--background)"} strokeWidth="3" />
        <path stroke={learning ? "var(--secondary)" : "var(--primary)"} opacity=".42" strokeWidth="3"
          d="M45 228A196 196 0 0 0 308 432M426 187A196 196 0 0 1 434 276M365 97A196 196 0 0 0 124 90" />
        <g stroke={accent} strokeWidth="7">
          <path d="M56 172l-25-10m42-10-17-24m42 10-5-21" />
          <path d="M424 315a196 196 0 0 1-58 83" />
        </g>
        <circle cx="410" cy="151" r="10" stroke={accent} strokeWidth="5" />
      </g>
    </svg>
  );
}

export function Homepage() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  const offer = familyOffer(defaultLocale);

  return (
    <>
      <Header />
      <main id="main">
        <section className="wrap hero grid items-center">
          <div>
            <h1>
              {t("heading")}{" "}
              <span className="relative block w-fit text-primary max-md:mx-auto">
                {t("highlight")}
                <svg className="absolute right-0 -bottom-[0.22em] h-[0.2em] w-3/5 fill-secondary"
                  viewBox="0 0 240 16" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 10C60 0 169-4 237 9Q242 11 236 12C163 6 76 8 6 16Q0 16 2 10Z" />
                </svg>
              </span>
            </h1>
            <p>{t("intro")}</p>
            <Signup />
            <small className="trial-note">{t("pricing.summary", offer)}</small>
          </div>
          <div className="hero-mascot">
            <MascotHalo />
            <img className="relative" width="480" height="480" src="/kangaroo.webp" alt="" />
          </div>
        </section>
        <section id="how">
          <div className="wrap">
            <h2>{t("how")}</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {(["bank", "allowance", "savings"] as const).map((step, index) => (
                <li key={step} className="step">
                  <div className="step-art">
                    <img src={`/steps/${step}.webp`} width="448" height="448" alt="" loading="lazy" />
                    <span className="number" aria-hidden="true">{index + 1}</span>
                  </div>
                  <div>
                    <h3>{t(`steps.${step}.title`)}</h3>
                    <p>{t(`steps.${step}.detail`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Pricing offer={offer} />
        <section id="learning" className="learning" aria-labelledby="learning-title">
          <div className="wrap">
            <div>
              <h2 id="learning-title">{t("learning.title")}</h2>
              <p>{t("learning.intro")}</p>
            </div>
            <div className="reading-mascot">
              <MascotHalo learning />
              <img className="relative" src="/kangaroo-reading.webp" width="480" height="480" loading="lazy" alt="" />
            </div>
            <ul>
              {lessons.map(({ key, icon }) => (
                <li key={key}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {icon}
                  </svg>
                  <div>
                    <h3>{t(`learning.${key}.title`)}</h3>
                    <p>{t(`learning.${key}.detail`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="wrap" id="faq">
          <h2>{t("questions")}</h2>
          <Accordion type="multiple">
            {(["price", "start", "banks", "renewal", "early", "expiry", "refund", "money", "accounts", "phone", "interest", "rewards", "goals"] as const).map((item) => (
              <AccordionItem key={item} value={item}>
                <AccordionTrigger>{t(`answers.${item}.question`)}</AccordionTrigger>
                <AccordionContent forceMount>
                  <p>{t(`answers.${item}.answer`, offer)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <section className="wrap invite">
          <div>
            <h2>{t("invite.title")}</h2>
            <p>{t("invite.detail", offer)}</p>
            <Signup variant="secondary" />
          </div>
          <figure aria-hidden="true">
            <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 400 400">
              <circle cx="200" cy="228" r="177" fill="currentColor" opacity=".12" />
              <g fill="none" stroke="currentColor" strokeWidth="2" opacity=".32">
                <circle cx="200" cy="228" r="164" />
                <path d="M12 276a194 194 0 0 1 98-220m183 2a194 194 0 0 1 101 170" />
              </g>
              <g fill="none" stroke="var(--secondary)" strokeLinecap="round" strokeWidth="6">
                <path d="M26 121l-22-9m35-6-15-20m33 9-5-21" />
                <path d="M394 228a194 194 0 0 1-20 86" />
                <circle cx="390" cy="157" r="8" strokeWidth="4" />
              </g>
            </svg>
            <img className="relative" width="400" height="400" src="/kangaroo-coins.webp" alt="" loading="lazy" />
          </figure>
        </section>
      </main>
      <Footer />
    </>
  );
}
