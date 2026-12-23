import { useTranslation } from "@kapesko/i18n/react";
import { Badge, Card, CardContent } from "@kapesko/ui";
import { Signup } from "./Signup";
import type { familyOffer } from "@kapesko/i18n";

type PricingProps = {
  offer: ReturnType<typeof familyOffer>;
};

export function Pricing({ offer }: PricingProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.pricing" });

  return (
    <section className="wrap pricing" id="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title">{t("title")}</h2>
      <Card className="mx-auto grid max-w-[450px] grid-cols-1 gap-0 overflow-hidden py-0 md:max-w-[860px] md:grid-cols-2">
        <CardContent className="offer bg-primary-subtle">
          <Badge variant="secondary">{t("introductory")}</Badge>
          <p><strong>{offer.price}</strong> {t("period")}</p>
          <p>{t("bank")}</p>
          <p className="one-time">{t("oneTime")}</p>
          <Signup />
          <small>{t("trial", offer)}</small>
        </CardContent>
        <CardContent className="benefits text-left">
          <h3>{t("included")}</h3>
          <ul>
            {(["accounts", "allowance", "interest", "goals", "history", "reports"] as const).map(key => (
              <li key={key}><span aria-hidden="true">✓</span>{t(`features.${key}`)}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
