import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { paths } from "@kapesko/utils";

export function ErrorPage({ status }: { status: 404 | 500 }) {
  const { t } = useTranslation("website", { keyPrefix: "errors" });
  return (
    <main className="page-container flex min-h-svh flex-col items-center justify-center gap-6 py-12 text-center">
      <a className="brand mb-6" href={paths.home}><Logo variant="coin" /></a>
      <strong className="text-primary">{status}</strong>
      <h1 className="text-display font-heading leading-heading tracking-heading">{t(`${status}.title`)}</h1>
      <p className="text-lg leading-body text-muted-foreground">{t(`${status}.message`)}</p>
      <a className="text-primary underline" href={paths.home}>{t("back")}</a>
    </main>
  );
}
