import { useTranslation } from "@kapesko/i18n/react";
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
      <div className="family-plan">
        <div className="offer">
          <span className="introductory">{t("introductory")}</span>
          <p><strong>{offer.price}</strong> {t("period")}</p>
          <p>{t("bank")}</p>
          <p className="one-time">{t("oneTime")}</p>
          <Signup currency={offer.currency} />
          <small>{t("trial", offer)}</small>
        </div>
        <div className="benefits">
          <h3>{t("included")}</h3>
          <ul>
            {(["accounts", "allowance", "interest", "goals", "history", "reports"] as const).map(key => (
              <li key={key}><span aria-hidden="true">✓</span>{t(`features.${key}`)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
