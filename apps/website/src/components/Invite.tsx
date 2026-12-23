import { useTranslation } from "@kapesko/i18n/react";
import { Signup } from "./Signup";
import type { familyOffer } from "@kapesko/i18n";

type InviteProps = {
  offer: ReturnType<typeof familyOffer>;
};

export function Invite({ offer }: InviteProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });

  return (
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
  );
}
