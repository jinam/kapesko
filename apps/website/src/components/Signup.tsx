import { useTranslation } from "@kapesko/i18n/react";
import { Button } from "@kapesko/ui";
import { ArrowRight } from "lucide-react";

type SignupProps = {
  variant?: "default" | "secondary";
  className?: string;
};

export function Signup({ variant = "default", className }: SignupProps) {
  const { t } = useTranslation("website", { keyPrefix: "homepage.signup" });

  return (
    <Button type="button" variant={variant} size="lg" className={className} disabled>
      {t("start")}
      <ArrowRight aria-hidden="true" />
    </Button>
  );
}
