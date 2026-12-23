import { useTranslation } from "@kapesko/i18n/react";
import { MascotHalo } from "./MascotHalo";
import { Signup } from "./Signup";
import type { familyOffer } from "@kapesko/i18n";

type HeroProps = {
  offer: ReturnType<typeof familyOffer>;
};

export function Hero({ offer }: HeroProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
    <section className="page-container grid grid-cols-1 items-center pt-[clamp(36px,5vw,88px)] pb-10.5 max-md:text-center md:grid-cols-2 md:pb-21">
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
      <div className="relative w-full max-w-[400px] justify-self-center max-md:mt-7 md:max-w-[480px]">
        <MascotHalo />
        <img className="relative" width="480" height="480" src="/kangaroo.webp" alt="" />
      </div>
    </section>
  );
}
