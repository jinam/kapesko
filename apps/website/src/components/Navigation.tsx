import { paths } from "@kapesko/utils";
import { useRef, useState } from "react";
import { useTranslation } from "@kapesko/i18n/react";
import { Button, Link, Separator } from "@kapesko/ui";
import { Menu, Moon, Sun, X } from "lucide-react";
import { BrandLink } from "./BrandLink";

function ThemeToggle({ className }: { className: string }) {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  function toggle() {
    const root = document.documentElement;
    const theme = root.classList.toggle("dark") ? "dark" : "light";
    root.dataset.theme = theme;
    try { localStorage.setItem("kapesko-theme", theme); } catch { /* Storage may be disabled. */ }
  }
  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggle}
      className={`bg-muted text-foreground not-disabled:hover:text-primary dark:text-secondary dark:not-disabled:hover:text-secondary ${className}`}>
      <span className="dark:hidden" title={t("darkMode")}>
        <span className="sr-only">{t("darkMode")}</span>
        <Moon className="size-[22px]" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="hidden dark:block" title={t("lightMode")}>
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
    <header
      id="top"
      className="page-container flex items-center justify-between gap-5 py-5 md:py-7 nav-compact:flex-wrap nav-compact:gap-2"
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <a className="absolute -top-25 bg-card p-3 focus:top-2 focus:z-1" href="#main">{t("skip")}</a>
      <BrandLink placement="header" className="nav-compact:mr-auto" />
      <ThemeToggle className="nav-wide:hidden" />
      <Button ref={toggle} type="button" variant="ghost" size="icon" className="w-10 not-disabled:hover:bg-transparent not-disabled:hover:text-inherit nav-wide:hidden"
        aria-label={t("menu")} aria-expanded={open}
        aria-controls="sections" onClick={() => setOpen(!open)}>
        <MenuIcon className="size-6" aria-hidden="true" />
      </Button>
      <nav
        id="sections"
        className={`${open ? "flex" : "hidden"} items-center font-semibold
          nav-compact:mt-3 nav-compact:basis-full nav-compact:flex-col nav-compact:border-y nav-compact:border-border nav-compact:[&>a]:p-[11px]
          nav-wide:ml-auto nav-wide:flex nav-wide:gap-[clamp(14px,1.65vw,24px)]`}
        aria-label={common("navigation")}
        onClick={() => setOpen(false)}
      >
        <Links />
        <Button type="button" variant="link" className="h-auto p-0 nav-compact:p-[11px]" disabled>
          {t("signup.login")}
        </Button>
      </nav>
      <ThemeToggle className="nav-compact:hidden" />
    </header>
  );
}

export function Footer() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const contact = import.meta.env.VITE_CONTACT_EMAIL;
  const terms = import.meta.env.VITE_TERMS_URL;
  return (
    <footer className="page-container pt-11 pb-6 md:pt-15 md:pb-8">
      <div className="flex items-center justify-between gap-5 nav-compact:flex-col nav-compact:gap-3">
        <BrandLink placement="footer" href="#top" />
        <nav className="flex items-center font-semibold nav-compact:flex-col nav-compact:[&>a]:p-[11px] nav-wide:gap-[clamp(18px,2.5vw,36px)]" aria-label={t("footer")}>
          <Links />
        </nav>
      </div>
      <Separator className="mt-8 mb-6" />
      <div className="flex flex-wrap items-center justify-between gap-5 text-[15px] text-muted-foreground nav-compact:flex-col nav-compact:gap-3">
        <span className="nav-wide:mr-auto">© {new Date().getFullYear()} Kapesko</span>
        {contact && <Link variant="navigation" href={`mailto:${contact}`}>{contact}</Link>}
        <Link variant="navigation" href={paths.privacy}>{t("privacy")}</Link>
        {terms && <Link variant="navigation" href={terms}>{t("terms")}</Link>}
      </div>
    </footer>
  );
}
