import { defaultLocale, isLocale } from "@kapesko/i18n";
import { createWebappI18n } from "@kapesko/i18n/webapp";
import { I18nextProvider, useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type InstallPrompt = Event & {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
};

function Welcome() {
  const { t } = useTranslation("webapp");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(() => matchMedia("(display-mode: standalone)").matches);

  useEffect(() => {
    function ready(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    }
    function added() {
      setInstalled(true);
      setPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", added);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", added);
    };
  }, []);

  return (
    <main>
      <Logo />
      <img src="/icon-192.png" alt="" width="96" height="96" />
      <h1>{t("title")}</h1>
      <p>{t(installed ? "installed" : "intro")}</p>
      {!installed && (prompt ? (
        <button onClick={() => {
          setPrompt(null);
          void prompt.prompt();
        }}>{t("install")}</button>
      ) : (
        <details>
          <summary>{t("help")}</summary>
          <p>{t("ios")}</p>
          <p>{t("android")}</p>
        </details>
      ))}
    </main>
  );
}

const requested = new URLSearchParams(location.search).get("lang") ?? navigator.language.split("-")[0];
const lang = isLocale(requested) ? requested : defaultLocale;
document.documentElement.lang = lang;
createRoot(document.getElementById("root")!).render(
  <I18nextProvider i18n={createWebappI18n(lang)}><Welcome /></I18nextProvider>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(error => console.error("Service worker registration failed", error));
}
