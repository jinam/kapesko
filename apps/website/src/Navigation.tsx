import { paths } from "@kapesko/utils";
import { useRef, useState } from "react";
import { useTranslation } from "@kapesko/i18n/react";
import { Button, Logo, Separator } from "@kapesko/ui";

function ThemeToggle() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  function toggle() {
    const root = document.documentElement;
    const theme = root.classList.toggle("dark") ? "dark" : "light";
    root.dataset.theme = theme;
    try { localStorage.setItem("kapesko-theme", theme); } catch { /* Storage may be disabled. */ }
  }
  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggle}
      className="theme-toggle bg-muted text-foreground hover:text-primary dark:text-secondary dark:hover:text-secondary">
      <span className="to-dark" title={t("darkMode")}>
        <span className="sr-only">{t("darkMode")}</span>
        <svg className="size-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.8 13.6A9 9 0 0 1 10.4 3.2a7.5 7.5 0 0 0 10.4 10.4Z" />
        </svg>
      </span>
      <span className="to-light" title={t("lightMode")}>
        <span className="sr-only">{t("lightMode")}</span>
        <svg className="size-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
    </Button>
  );
}

function Links() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  return (
    <>
      <a href="#how">{t("how")}</a>
      <a href="#pricing">{t("pricing.nav")}</a>
      <a href="#learning">{t("learn")}</a>
      <a href="#faq">{t("faq")}</a>
    </>
  );
}

export function Header() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const { t: common } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header id="top" className="wrap" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <a className="skip" href="#main">{t("skip")}</a>
      <a className="brand" href={paths.home}><Logo variant="coin" /></a>
      <ThemeToggle />
      <Button ref={toggle} type="button" variant="ghost" size="icon" className="menu-toggle w-10 hover:bg-transparent hover:text-inherit"
        aria-label={t("menu")} aria-expanded={open}
        aria-controls="sections" onClick={() => setOpen(!open)}>
        <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "M5 5l14 14M5 19L19 5" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </Button>
      <nav id="sections" aria-label={common("navigation")} onClick={() => setOpen(false)}>
        <Links />
        <Button type="button" variant="link" className="h-auto p-0" disabled>
          {t("signup.login")}
        </Button>
      </nav>
    </header>
  );
}

export function Footer() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const contact = import.meta.env.VITE_CONTACT_EMAIL;
  const terms = import.meta.env.VITE_TERMS_URL;
  return (
    <footer className="wrap">
      <div className="footer-row">
        <a className="brand" href="#top"><Logo variant="coin" /></a>
        <nav aria-label={t("footer")}><Links /></nav>
      </div>
      <Separator className="mt-8 mb-6" />
      <div className="footer-row legal">
        <span>© {new Date().getFullYear()} Kapesko</span>
        {contact && <a href={`mailto:${contact}`}>{contact}</a>}
        <a href={paths.privacy}>{t("privacy")}</a>
        {terms && <a href={terms}>{t("terms")}</a>}
      </div>
    </footer>
  );
}
