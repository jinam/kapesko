import type { Currency } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";

const url = import.meta.env.VITE_SIGNUP_URL || (import.meta.env.DEV ? "http://localhost:3100" : "https://app.kapesko.com");

export function Signup({ currency, login = false }: { currency: Currency; login?: boolean }) {
  const { t, i18n } = useTranslation("website", { keyPrefix: "homepage.signup" });
  const target = new URL(url);
  target.searchParams.set("lang", i18n.language);
  target.searchParams.set("currency", currency);

  if (login) return <a className="text-primary" href={target.href}>{t("login")}</a>;

  return (
    <a className="action inline-flex items-center justify-center gap-3 rounded-full bg-primary text-primary-foreground"
      href={target.href}>
      {t("start")}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
