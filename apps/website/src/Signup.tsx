import { useTranslation } from "@kapesko/i18n/react";
import { Button } from "@kapesko/ui";

export function Signup({ variant = "default" }: { variant?: "default" | "secondary" }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.signup" });

  return (
    <Button type="button" variant={variant} size="lg" className="action" disabled>
      {t("start")}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Button>
  );
}
