import { useTranslation } from "@kapesko/i18n/react";

export function Signup({ login = false }: { login?: boolean }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.signup" });

  if (login) return <button type="button" className="text-primary" disabled>{t("login")}</button>;

  return (
    <button type="button" disabled className="action inline-flex items-center justify-center gap-3 rounded-full bg-primary text-primary-foreground">
      {t("start")}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
