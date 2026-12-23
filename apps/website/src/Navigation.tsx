import { paths } from "@kapesko/utils";
import { useRef, useState } from "react";
import { useTranslation } from "@kapesko/i18n/react";
import { Button, Link, Separator } from "@kapesko/ui";
import { Menu, Moon, Sun, X } from "lucide-react";
import { BrandLink } from "./BrandLink";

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
        <Moon className="size-[22px]" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="to-light" title={t("lightMode")}>
        <span className="sr-only">{t("lightMode")}</span>
        <Sun className="size-[22px]" strokeWidth={1.8} aria-hidden="true" />
      </span>
    </Button>
  );
}

function Links() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  return (
    <>
      <Link variant="navigation" href="#how">{t("how")}</Link>
      <Link variant="navigation" href="#pricing">{t("pricing.nav")}</Link>
      <Link variant="navigation" href="#learning">{t("learn")}</Link>
      <Link variant="navigation" href="#faq">{t("faq")}</Link>
    </>
  );
}

export function Header() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const { t: common } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const MenuIcon = open ? X : Menu;
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header id="top" className="page-container" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <a className="skip" href="#main">{t("skip")}</a>
      <BrandLink />
      <ThemeToggle />
      <Button ref={toggle} type="button" variant="ghost" size="icon" className="menu-toggle w-10 hover:bg-transparent hover:text-inherit"
        aria-label={t("menu")} aria-expanded={open}
        aria-controls="sections" onClick={() => setOpen(!open)}>
        <MenuIcon className="size-6" aria-hidden="true" />
      </Button>
      <nav id="sections" className="font-semibold" aria-label={common("navigation")} onClick={() => setOpen(false)}>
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
    <footer className="page-container">
      <div className="footer-row">
        <BrandLink href="#top" />
        <nav className="font-semibold" aria-label={t("footer")}><Links /></nav>
      </div>
      <Separator className="mt-8 mb-6" />
      <div className="footer-row legal flex-wrap text-[15px] text-muted-foreground">
        <span>© {new Date().getFullYear()} Kapesko</span>
        {contact && <Link variant="navigation" href={`mailto:${contact}`}>{contact}</Link>}
        <Link variant="navigation" href={paths.privacy}>{t("privacy")}</Link>
        {terms && <Link variant="navigation" href={terms}>{t("terms")}</Link>}
      </div>
    </footer>
  );
}
