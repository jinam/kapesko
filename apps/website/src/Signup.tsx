import { paths } from "@kapesko/utils";
import type { Currency } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";

export function Signup({ currency, login = false }: { currency: Currency; login?: boolean }) {
  const { t, i18n } = useTranslation("website", { keyPrefix: "homepage.signup" });
  const params = new URLSearchParams({ lang: i18n.language, currency });
  const href = (login ? paths.login : paths.register) + "?" + params;

  if (login) return <a className="text-primary" href={href}>{t("login")}</a>;

  return (
    <a className="action inline-flex items-center justify-center gap-3 rounded-full bg-primary text-primary-foreground"
      href={href}>
      {t("start")}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
