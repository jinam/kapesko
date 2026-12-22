import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { createRoot, hydrateRoot } from "react-dom/client";
import { Homepage } from "./Homepage";
import { resolveHome } from "./home";
import "./index.css";

if (import.meta.env.DEV && /^\/cz(?:\/(?:index\.html)?)?$/.test(location.pathname)) {
  history.replaceState(null, "", "/" + location.search + location.hash);
}
const root = document.getElementById("root")!;
const home = resolveHome(location.pathname);
const i18n = createWebsiteI18n(home.lang);
const currency = (root.dataset.currency ?? (import.meta.env.DEV ? "CZK" : "USD")) === "CZK" ? "CZK" : "USD";
const app = <I18nextProvider i18n={i18n}><Homepage home={home} currency={currency} /></I18nextProvider>;

if (import.meta.env.DEV) {
  document.documentElement.lang = home.lang;
  document.title = i18n.t("website:homepage.title");
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
