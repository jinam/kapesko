import type { Currency } from "./currencies";
import { useTranslation } from "@kapesko/i18n/react";

export function Signup({ currency }: { currency: Currency }) {
  const { t, i18n } = useTranslation("website", { keyPrefix: "homepage.signup" });
  const url = import.meta.env.VITE_SIGNUP_URL;
  const className = "action inline-flex items-center justify-center gap-3 rounded-full bg-primary text-primary-foreground";
  const label = (
    <>
      {t("start")}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );

  if (url) {
    const target = new URL(url);
    target.searchParams.set("lang", i18n.language);
    target.searchParams.set("currency", currency);
    return <a className={className} href={target.href}>{label}</a>;
  }

  return (
    <button className={className} aria-haspopup="dialog"
      onClick={() => document.querySelector<HTMLDialogElement>("#signup-preview")?.showModal()}>
      {label}
    </button>
  );
}

export function SignupPreview() {
  const { t } = useTranslation("website", { keyPrefix: "homepage.signup" });
  if (import.meta.env.VITE_SIGNUP_URL) return null;
  return (
    <dialog id="signup-preview" aria-labelledby="preview-title">
      <form method="dialog">
        <button aria-label={t("close")}>×</button>
      </form>
      <h2 id="preview-title">{t("title")}</h2>
      <p>{t("detail")}</p>
      <a href="#demo" className="action inline-flex rounded-full bg-primary text-primary-foreground"
        onClick={event => event.currentTarget.closest("dialog")?.close()}>{t("demo")}</a>
    </dialog>
  );
}
