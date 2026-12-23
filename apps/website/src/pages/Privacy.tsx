import { paths } from "@kapesko/utils";
import { useTranslation } from "@kapesko/i18n/react";
import { Link } from "@kapesko/ui";
import { BrandLink } from "../components/BrandLink";

export function Privacy() {
  const { t } = useTranslation("website", { keyPrefix: "privacy" });
  return (
    <main className="page-container max-w-[680px] py-12">
      <BrandLink />
      <h1 className="my-12 text-[clamp(2rem,6vw,3rem)] font-heading leading-heading tracking-heading">{t("title")}</h1>
      {(["account", "bank", "device"] as const).map(key => (
        <section key={key} className="mb-8">
          <h2 className="mb-3 text-2xl font-heading leading-heading tracking-heading">{t(key)}</h2>
          <p className="text-lg leading-body text-muted-foreground">{t(`${key}Text`)}</p>
        </section>
      ))}
      <Link href={paths.home}>{t("back")}</Link>
    </main>
  );
}
