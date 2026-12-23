import { useTranslation } from "@kapesko/i18n/react";

export function HowItWorks() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
    <section id="how" className="bg-primary-subtle py-13 md:pt-18 md:pb-22">
      <div className="page-container">
        <h2 className="mb-8 text-center text-heading font-heading leading-heading tracking-heading md:mb-12">
          {t("how")}
        </h2>
        <ol className="grid gap-8 md:grid-cols-3">
          {(["bank", "allowance", "savings"] as const).map((step, index) => (
            <li key={step} className="max-md:grid max-md:grid-cols-[min(26vw,128px)_1fr] max-md:items-center max-md:gap-5 md:text-center">
              <div className="rise-on-scroll relative w-full md:mx-auto md:mb-6 md:w-[min(65%,176px)]">
                <img src={`/steps/${step}.webp`} width="448" height="448" alt="" loading="lazy" />
                <span
                  className="absolute -top-[6%] -left-[5%] grid aspect-square w-[2em] place-items-center rounded-full bg-primary
                    text-sm/normal font-heading text-primary-foreground ring-3 ring-primary-subtle md:top-0 md:text-xl/normal"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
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
  );
}
