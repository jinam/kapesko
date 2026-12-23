import { useTranslation } from "@kapesko/i18n/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kapesko/ui";
import type { familyOffer } from "@kapesko/i18n";

type FAQProps = {
  offer: ReturnType<typeof familyOffer>;
};

export function FAQ({ offer }: FAQProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
    <section className="page-container max-w-[760px] py-13 md:pt-18 md:pb-22" id="faq">
      <h2 className="mb-8 text-center text-heading font-heading leading-heading tracking-heading md:mb-12">
        {t("questions")}
      </h2>
      <Accordion type="multiple">
        {(["price", "start", "banks", "renewal", "early", "expiry", "refund", "money", "accounts", "phone", "interest", "rewards", "goals"] as const).map((item) => (
          <AccordionItem key={item} value={item}>
            <AccordionTrigger>{t(`answers.${item}.question`)}</AccordionTrigger>
            <AccordionContent forceMount role={undefined} aria-labelledby={undefined}>
              <p className="leading-body">{t(`answers.${item}.answer`, offer)}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
