import { useTranslation } from "@kapesko/i18n/react";
import { paths } from "@kapesko/utils";
import { Link } from "@kapesko/ui";
import { BrandLink } from "../components/BrandLink";

export function ErrorPage({ status }: { status: 404 | 500 }) {
  const { t } = useTranslation("website", { keyPrefix: "errors" });
  return (
    <main className="page-container flex min-h-svh flex-col items-center justify-center gap-6 py-12 text-center">
      <BrandLink className="mb-6" />
      <strong className="text-primary">{status}</strong>
      <h1 className="text-display font-heading leading-heading tracking-heading">{t(`${status}.title`)}</h1>
      <p className="text-lg leading-body text-muted-foreground">{t(`${status}.message`)}</p>
      <Link href={paths.home}>{t("back")}</Link>
    </main>
  );
}
