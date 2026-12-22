import { appDestination, paths } from "@kapesko/utils";
import { useEffect, useRef, useState } from "react";
import { auth, AuthFailure } from "@kapesko/auth/browser";
import type { AuthError, AuthRequests, Session } from "@kapesko/auth";
import { familyOffer, type Currency, type Locale } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { RegistrationForm } from "./RegistrationForm";

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function AuthPage({ lang, currency, registering }: { lang: Locale; currency: Currency; registering: boolean }) {
  const { t } = useTranslation("client");
  const [state, setState] = useState<Session>({ stage: "guest" });
  const [search, setSearch] = useState<string>();
  const offer = familyOffer(lang, state.billingCurrency ?? currency);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<AuthError>();
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const deadline = useRef(0);

  async function run<K extends keyof AuthRequests>(key: K, args: AuthRequests[K]) {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const result = await auth(key, args);
      if (result.stage === "signedIn") {
        const target = new URLSearchParams(location.search).get("returnTo");
        location.replace(appDestination(target, location.origin));
        return;
      }
      setState(result);
      setEmail(result.email || "");
      setCode("");
      countdown(result.retryAfter || 0);
    } catch (e) {
      const issue = e instanceof AuthFailure ? e : new AuthFailure("unavailable");
      setError(issue.code);
      if (issue.retryAfter) countdown(issue.retryAfter);
      if (issue.code === "expired" || issue.code === "locked") {
        setState({ stage: "guest" });
        countdown(0);
      }
      if (key === "verifyCode") setCode("");
    } finally {
      setBusy(false);
    }
  }

  function countdown(seconds: number) {
    deadline.current = Date.now() + seconds * 1000;
    setWait(seconds);
  }

  useEffect(() => {
    setSearch(location.search);
    void run("session", undefined);
  }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    if (!busy && state.stage === "code") codeInput.current?.focus();
  }, [busy, state]);

  const logout = () => run("logout", undefined);
  const send = () => run("requestCode", { email: email.trim(), lang });
  const verify = (digits: string) => run("verifyCode", { email, code: digits });
  const counter = wait > 0 ? ` (${wait} s)` : "";
  return (
    <main className="panel-page">
      <header><a href={paths.home}><Logo variant="coin" /></a></header>
      <section className="panel" aria-busy={busy || search === undefined}>
        {state.stage === "guest" && <>
          {registering && <div className="portrait"><img src="/kangaroo-invite.webp" alt="" /></div>}
          <h1>{t(registering ? "registerTitle" : "loginTitle")}</h1>
          <p>{t(registering ? "registerIntro" : "loginIntro")}</p>
          <form onSubmit={event => { event.preventDefault(); void send(); }}>
            <label>{t("email")}
              <input name="email" type="email" disabled={busy || search === undefined} autoComplete="email" required maxLength={254}
                value={email} onChange={event => {
                  setEmail(event.target.value);
                  if (wait) countdown(0);
                  setError(undefined);
                }} placeholder="jana@example.com" />
            </label>
            <button disabled={busy || search === undefined || wait > 0}>{t("send")}{counter}</button>
          </form>
          {registering && <p className="offer">{t("offer", { price: offer.price, days: offer.days })}</p>}
          <a className="auth-switch" href={(registering ? paths.login : paths.register) + (search ?? "")}>
            {t(registering ? "toLogin" : "toRegister")}
          </a>
        </>}
        {state.stage === "code" && <>
          <h1>{t("inbox")}</h1>
          <p>{t("sent")} <strong>{email}</strong></p>
          <form onSubmit={event => { event.preventDefault(); void verify(code); }}>
            <label>{t("code")}
              <input className="digits" ref={codeInput} inputMode="numeric" autoComplete="one-time-code"
                pattern="[0-9]{6}" required value={code} readOnly={busy} placeholder="000000"
                onChange={event => {
                  const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
                  setCode(digits);
                  if (digits.length === 6) void verify(digits);
                }} />
            </label>
            <small>{t("valid")}</small>
            <button disabled={busy || code.length !== 6}>{t("verify")}</button>
          </form>
          <button className="link" disabled={busy || wait > 0} onClick={send}>{t("resend")}{counter}</button>
          <button className="link" disabled={busy} onClick={logout}>{t("change")}</button>
        </>}
        {state.stage === "registration" && <RegistrationForm
          email={email} lang={lang} timezone={timezone} currency={offer.currency} busy={busy}
          cancel={logout} submit={input => run("register", { ...input, billingCurrency: offer.currency })} />}
        {error && <p className="error" role="alert">{t(error)}</p>}
      </section>
    </main>
  );
}
