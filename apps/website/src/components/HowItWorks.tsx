import { useTranslation } from "@kapesko/i18n/react";

export function HowItWorks() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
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
  );
}
