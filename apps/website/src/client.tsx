import { paths } from "@kapesko/utils";
import { AuthPage } from "./AuthPage";
import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { createRoot, hydrateRoot } from "react-dom/client";
import { Privacy } from "./Privacy";
import { Homepage } from "./Homepage";
import { resolveHome } from "./home";
import "./index.css";

const root = document.getElementById("root")!;
const home = resolveHome(location.pathname);
const i18n = createWebsiteI18n(home.lang);
const currency = (root.dataset.currency ?? (import.meta.env.DEV ? "CZK" : "USD")) === "CZK" ? "CZK" : "USD";
const privacy = location.pathname === paths.privacy;
const register = location.pathname === paths.register;
const auth = register || location.pathname === paths.login;
const app = <I18nextProvider i18n={i18n}>
  {auth ? <AuthPage lang={home.lang} currency={currency} registering={register} /> :
    privacy ? <Privacy /> : <Homepage home={home} currency={currency} />}
</I18nextProvider>;

if (import.meta.env.DEV) {
  document.documentElement.lang = home.lang;
  document.title = auth ? i18n.t(register ? "client:registerTitle" : "client:loginTitle")
    : i18n.t(privacy ? "website:privacy.title" : "website:homepage.title");
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
