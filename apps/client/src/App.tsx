import { bankIdFromPath, bankPath } from "./paths";
import { loginPath, paths } from "@kapesko/utils";
import { useEffect, useState, type ReactNode } from "react";
import { auth, AuthFailure } from "@kapesko/auth/browser";
import type { User } from "@kapesko/graphql";
import { formatDate, type Locale } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { AccountHistory } from "./AccountHistory";
import { BankAccess } from "./BankAccess";
import { me } from "./graphql/client";

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

function expired() {
  const returnTo = location.pathname + location.search + location.hash;
  location.replace(loginPath(returnTo));
}

export function App({ lang, children }: { lang: Locale; children: ReactNode }) {
  const { t } = useTranslation("client");
  const bankId = bankIdFromPath(location.pathname);
  const home = location.pathname === paths.app;
  const [payment] = useState(() => home ? new URLSearchParams(location.search).get("payment") : null);
  const [user, setUser] = useState<User>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const banks = user?.banks.filter(bank => home || bank.id === bankId) ?? [];

  const checkout = payment && payment !== "cancelled"
    ? banks.find(bank => bank.isOwner && bank.lastCheckoutId === payment)
    : undefined;

  useEffect(() => {
    if (!user || !payment || checkout?.paymentStatus === "open" || checkout?.paymentStatus === "processing") return;
    const url = new URL(location.href);
    url.searchParams.delete("payment");
    history.replaceState(null, "", url);
  }, [user, payment, checkout]);

  async function run(action: "refresh" | "logout") {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      if (action === "logout") {
        await auth("logout", undefined);
        location.replace(paths.home);
      } else {
        setUser(await me());
      }
    } catch (error) {
      if (error instanceof AuthFailure && error.code === "expired") return expired();
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const refresh = () => run("refresh");
  useEffect(() => { void refresh(); }, []);

  return (
    <main className="panel-page">
      <header><a href={paths.app}><Logo variant="coin" /></a></header>
      <section className="panel" aria-busy={busy}>
        {!home && <a className="auth-switch" href={paths.app}>{t("home")}</a>}
        {!home && !bankId ? <h1>404 · {t("notFound")}</h1> : !user ? (
          failed ? <button onClick={refresh}>{t("retry")}</button> : <p>{t("loading")}</p>
        ) : <>
          <h1>{home ? t("home") : t("bankDetail")}</h1>
          <p>{user.name} · {user.email}</p>
          {payment === "cancelled" && <p role="status">{t("cancelled")}</p>}
          {bankId && !banks.length && <p>{t("missingBank")}</p>}
          {banks.map(bank => (
            <article key={bank.id}>
              <h2>{home ? <a href={bankPath(bank.id)}>{bank.name}</a> : bank.name}</h2>
              <small>{bank.status === "readOnly" || !bank.validUntil
                ? t("readOnly")
                : t(bank.status, { date: formatDate(new Date(bank.validUntil), lang, timezone) })}</small>
              {bank.accounts.map(account => (
                <AccountHistory onExpired={expired} key={account.id} account={account} lang={lang} timezone={timezone} />
              ))}
              {!bank.accounts.length && <p>{t("empty")}</p>}
              {bank.isOwner && <BankAccess bank={bank} returned={bank === checkout}
                lang={lang} busy={busy} refresh={refresh} onExpired={expired} />}
            </article>
          ))}
          {children}
          <button className="link" disabled={busy} onClick={() => run("logout")}>{t("logout")}</button>
        </>}
        {failed && <p className="error" role="alert">{t("unavailable")}</p>}
      </section>
    </main>
  );
}
