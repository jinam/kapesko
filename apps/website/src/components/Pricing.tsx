import { useTranslation } from "@kapesko/i18n/react";
import { Badge, Card, CardContent } from "@kapesko/ui";
import { Check } from "lucide-react";
import { Signup } from "./Signup";
import type { familyOffer } from "@kapesko/i18n";

type PricingProps = {
  offer: ReturnType<typeof familyOffer>;
};

export function Pricing({ offer }: PricingProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.pricing" });

  return (
    <section className="page-container py-13 text-center md:py-20" id="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title" className="mb-8 text-heading font-heading leading-heading tracking-heading text-balance md:mb-12">
        {t("title")}
      </h2>
      <Card className="mx-auto grid max-w-[450px] grid-cols-1 gap-0 overflow-hidden py-0 md:max-w-[860px] md:grid-cols-2">
        <CardContent className="content-center bg-primary-subtle px-5 py-7 md:p-[clamp(28px,4vw,48px)]">
          <Badge variant="secondary">{t("introductory")}</Badge>
          <p className="text-lg leading-body">
            <strong className="me-1.5 text-[clamp(44px,5vw,60px)] tracking-[-0.04em]">{offer.price}</strong>{" "}
            {t("period")}
          </p>
          <p className="text-lg leading-body">{t("bank")}</p>
          <p className="mx-auto mt-3.5 max-w-[29ch] text-base leading-body font-semibold">{t("oneTime")}</p>
          <Signup className="mx-auto mt-6 mb-2.5 max-md:px-4 max-md:text-base/normal" />
          <small className="block text-[15px]">{t("trial", offer)}</small>
        </CardContent>
        <CardContent className="content-center px-5 py-7 text-left md:p-[clamp(28px,4vw,48px)]">
          <h3 className="mb-3 text-subheading font-heading leading-heading tracking-heading text-balance">
            {t("included")}
          </h3>
          <ul className="mt-6 grid gap-3.5 text-[17px]">
            {(["accounts", "allowance", "interest", "goals", "history", "reports"] as const).map(key => (
              <li key={key} className="flex gap-3">
                <Check className="mt-1 size-4.5 shrink-0 text-primary" aria-hidden="true" />
                {t(`features.${key}`)}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
