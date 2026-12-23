import { useTranslation } from "@kapesko/i18n/react";
import { Coins, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { MascotHalo } from "./MascotHalo";

const lessons = [
  { key: "value", icon: Coins },
  { key: "interest", icon: TrendingUp },
  { key: "goal", icon: Target },
  { key: "mistakes", icon: ShieldCheck },
] as const;

export function Learning() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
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
  );
}
