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
    <section id="learning" className="bg-secondary-subtle py-13 md:py-19" aria-labelledby="learning-title">
      <div className="page-container grid grid-cols-1 gap-6 md:grid-cols-[1.15fr_1fr] md:gap-x-[5%] md:gap-y-8">
        <div className="max-md:text-center">
          <h2 id="learning-title" className="mb-4.5 text-heading font-heading leading-heading tracking-heading text-balance">
            {t("learning.title")}
          </h2>
          <p className="text-lg leading-body text-muted-foreground">{t("learning.intro")}</p>
        </div>
        <div className="relative w-[min(68%,260px)] place-self-center md:col-start-2 md:row-span-2 md:row-start-1 md:w-[min(100%,480px)]">
          <MascotHalo learning />
          <img className="rise-on-scroll relative" src="/kangaroo-reading.webp" width="480" height="480" loading="lazy" alt="" />
        </div>
        <ul className="grid gap-5.5">
          {lessons.map(({ key, icon: Icon }) => (
            <li key={key} className="flex gap-3 md:gap-4">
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
