import { useTranslation } from "@kapesko/i18n/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kapesko/ui";
import { Coins, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { Footer, Header } from "../components/Navigation";
import { Signup } from "../components/Signup";
import { Pricing } from "../components/Pricing";
import { defaultLocale, familyOffer } from "@kapesko/i18n";

const lessons = [
  { key: "value", icon: Coins },
  { key: "interest", icon: TrendingUp },
  { key: "goal", icon: Target },
  { key: "mistakes", icon: ShieldCheck },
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
        <section className="page-container hero grid items-center">
          <div>
            <h1 className="text-display font-heading leading-heading tracking-heading">
              {t("heading")}{" "}
              <span className="relative block w-fit text-primary max-md:mx-auto">
                {t("highlight")}
                <svg className="absolute right-0 -bottom-[0.22em] h-[0.2em] w-3/5 fill-secondary"
                  viewBox="0 0 240 16" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 10C60 0 169-4 237 9Q242 11 236 12C163 6 76 8 6 16Q0 16 2 10Z" />
                </svg>
              </span>
            </h1>
            <p className="mt-5 mb-6 max-w-[440px] text-lg leading-body text-muted-foreground max-md:mx-auto md:mt-6 md:mb-8 md:text-[21px]">
              {t("intro")}
            </p>
            <Signup />
            <small className="mt-3 block text-[15px] text-balance text-muted-foreground">{t("pricing.summary", offer)}</small>
          </div>
          <div className="hero-mascot">
            <MascotHalo />
            <img className="relative" width="480" height="480" src="/kangaroo.webp" alt="" />
          </div>
        </section>
        <section id="how">
          <div className="page-container">
            <h2 className="mb-8 text-center text-heading font-heading leading-heading tracking-heading md:mb-12">
              {t("how")}
            </h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {(["bank", "allowance", "savings"] as const).map((step, index) => (
                <li key={step} className="step">
                  <div className="step-art">
                    <img src={`/steps/${step}.webp`} width="448" height="448" alt="" loading="lazy" />
                    <span className="number text-sm/normal font-heading md:text-xl/normal" aria-hidden="true">{index + 1}</span>
                  </div>
                  <div>
                    <h3 className="mb-2 text-subheading font-heading leading-heading tracking-heading text-balance md:mb-3">
                      {t(`steps.${step}.title`)}
                    </h3>
                    <p className="mx-auto text-base leading-body text-pretty text-muted-foreground md:max-w-[32ch] md:text-lg">
                      {t(`steps.${step}.detail`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Pricing offer={offer} />
        <section id="learning" className="learning" aria-labelledby="learning-title">
          <div className="page-container">
            <div>
              <h2 id="learning-title" className="mb-4.5 text-heading font-heading leading-heading tracking-heading text-balance">
                {t("learning.title")}
              </h2>
              <p className="text-lg leading-body text-muted-foreground">{t("learning.intro")}</p>
            </div>
            <div className="reading-mascot">
              <MascotHalo learning />
              <img className="relative" src="/kangaroo-reading.webp" width="480" height="480" loading="lazy" alt="" />
            </div>
            <ul>
              {lessons.map(({ key, icon: Icon }) => (
                <li key={key}>
                  <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="mb-[5px] text-[21px] font-heading leading-heading tracking-heading text-balance">
                      {t(`learning.${key}.title`)}
                    </h3>
                    <p className="text-base leading-body text-pretty text-muted-foreground md:text-[17px]">
                      {t(`learning.${key}.detail`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="page-container" id="faq">
          <h2 className="mb-8 text-center text-heading font-heading leading-heading tracking-heading md:mb-12">
            {t("questions")}
          </h2>
          <Accordion type="multiple">
            {(["price", "start", "banks", "renewal", "early", "expiry", "refund", "money", "accounts", "phone", "interest", "rewards", "goals"] as const).map((item) => (
              <AccordionItem key={item} value={item}>
                <AccordionTrigger>{t(`answers.${item}.question`)}</AccordionTrigger>
                <AccordionContent forceMount>
                  <p className="leading-body">{t(`answers.${item}.answer`, offer)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <section className="page-container invite">
          <div>
            <h2 className="mb-4.5 text-[clamp(26px,7vw,34px)] font-heading leading-heading tracking-heading text-balance md:text-heading">
              {t("invite.title")}
            </h2>
            <p className="mb-7 max-w-[40ch] text-lg leading-body max-md:mx-auto">{t("invite.detail", offer)}</p>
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
