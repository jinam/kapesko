import { defaultLocale } from "@kapesko/i18n";
import { I18nextProvider } from "@kapesko/i18n/react";
import { createWebsiteI18n } from "@kapesko/i18n/website";
import { createRoot, hydrateRoot } from "react-dom/client";
import { pages } from "./routes";
import "./index.css";

const root = document.getElementById("root")!;
const page = pages.find(({ path }) => path === location.pathname);
if (page) {
  const i18n = createWebsiteI18n(defaultLocale);
  const app = <I18nextProvider i18n={i18n}><page.Component /></I18nextProvider>;
  if (import.meta.env.DEV) {
    document.title = i18n.t(page.title);
    createRoot(root).render(app);
  } else {
    hydrateRoot(root, app);
  }
}
