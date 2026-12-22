import type { Currency } from "@kapesko/i18n";
import { Signup } from "./Signup";
import { useRef, useState } from "react";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { type Home } from "./home";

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

export function Header({ home, currency }: { home: Home; currency: Currency }) {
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
      <a className="brand" href={home.path}><Logo variant="coin" /></a>
      <button ref={toggle} className="menu-toggle" aria-label={t("menu")} aria-expanded={open}
        aria-controls="sections" onClick={() => setOpen(!open)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "M5 5l14 14M5 19L19 5" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <nav id="sections" aria-label={common("navigation")} onClick={() => setOpen(false)}>
        <Links />
        <Signup currency={currency} login />
      </nav>
    </header>
  );
}

export function Footer() {
  const { t } = useTranslation("website", { keyPrefix: "homepage" });
  const contact = import.meta.env.VITE_CONTACT_EMAIL;
  const privacy = import.meta.env.VITE_PRIVACY_URL;
  const terms = import.meta.env.VITE_TERMS_URL;
  return (
    <footer className="wrap">
      <div className="footer-row">
        <a className="brand" href="#top"><Logo variant="coin" /></a>
        <nav aria-label={t("footer")}><Links /></nav>
      </div>
      <div className="footer-row legal">
        <span>© {new Date().getFullYear()} Kapesko</span>
        {contact && <a href={`mailto:${contact}`}>{contact}</a>}
        {privacy && <a href={privacy}>{t("privacy")}</a>}
        {terms && <a href={terms}>{t("terms")}</a>}
      </div>
    </footer>
  );
}
