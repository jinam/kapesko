import { useTranslation } from "@kapesko/i18n/react";
import { Button } from "@kapesko/ui";
import { ArrowRight } from "lucide-react";

export function Signup({ variant = "default" }: { variant?: "default" | "secondary" }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.signup" });

  return (
    <Button type="button" variant={variant} size="lg" className="action" disabled>
      {t("start")}
      <ArrowRight aria-hidden="true" />
    </Button>
  );
}
