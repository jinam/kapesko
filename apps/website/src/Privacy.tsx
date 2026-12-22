import { paths } from "@kapesko/utils";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";

export function Privacy() {
  const { t } = useTranslation("website", { keyPrefix: "privacy" });
  return (
    <main className="wrap privacy">
      <a className="brand" href={paths.home}><Logo variant="coin" /></a>
      <h1>{t("title")}</h1>
      {(["account", "bank", "device"] as const).map(key => (
        <section key={key} className="mb-8">
          <h2>{t(key)}</h2>
          <p>{t(`${key}Text`)}</p>
        </section>
      ))}
      <a className="text-primary underline" href={paths.home}>{t("back")}</a>
    </main>
  );
}
