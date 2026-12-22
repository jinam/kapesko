import { BankAccess } from "./BankAccess";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { auth, AuthFailure } from "./auth";
import { me } from "./graphql/client";
import type { AuthError, AuthRequests, Session } from "@kapesko/auth";
import type { User } from "@kapesko/graphql";
import { familyOffer, formatDate, type Locale } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";
import { Logo } from "@kapesko/ui";
import { AccountHistory } from "./AccountHistory";
import { RegistrationForm } from "./RegistrationForm";

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function App({ lang, children }: { lang: Locale; children: ReactNode }) {
  const { t } = useTranslation("client");
  const params = new URLSearchParams(location.search);
  const currency = params.get("currency");
  const bankId = location.pathname.match(/^\/bank\/([^/]+)$/)?.[1] ?? params.get("bank");
  const registering = location.pathname === "/register";
  const detail = location.pathname.startsWith("/bank/");
  const [state, setState] = useState<Session & { user?: User }>();
  const banks = state?.user?.banks.filter(bank => !detail || bank.id === bankId) ?? [];
  const fallback = currency === "USD" ? "USD" : "CZK";
  const offer = familyOffer(lang, state?.billingCurrency ?? fallback);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<AuthError>();
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const deadline = useRef(0);

  function expired() {
    const login = new URL("/login" + location.search, location.origin);
    if (detail && bankId) login.searchParams.set("bank", bankId);
    window.history.replaceState(null, "", login);
    setState({ stage: "guest" });
    setError("expired");
    setCode("");
    countdown(0);
  }

  async function run<K extends keyof AuthRequests>(key: K, args: AuthRequests[K]) {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const result = await auth(key, args);
      if (result.stage === "signedIn") {
        if (state?.stage !== "signedIn") setState(undefined);
        const user = await me();
        if (location.pathname === "/login" || location.pathname === "/register") {
          const selected = user.banks.find(bank => bank.id === bankId);
          const path = selected ? "/bank/" + selected.id : "/";
          window.history.replaceState(null, "", path + (params.has("payment") ? location.search : ""));
        }
        setState({ ...result, user });
        setEmail(user.email);
      } else {
        if (result.stage === "guest" && !["/login", "/register"].includes(location.pathname)) {
          window.history.replaceState(null, "", "/login");
        }
        setState(result);
        setEmail(result.email || "");
      }
      setCode("");
      countdown(result.retryAfter || 0);
    } catch (e) {
      const issue = e instanceof AuthFailure ? e : new AuthFailure("unavailable");
      setError(issue.code);
      if (issue.retryAfter) countdown(issue.retryAfter);
      if (issue.code === "expired") expired();
      if (issue.code === "locked") setState({ stage: "guest" });
      if (key === "verifyCode") setCode("");
    } finally {
      setBusy(false);
    }
  }

  function countdown(seconds: number) {
    deadline.current = Date.now() + seconds * 1000;
    setWait(seconds);
  }

  useEffect(() => { void run("session", undefined); }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    if (!busy && state?.stage === "code") codeInput.current?.focus();
  }, [busy, state]);

  const logout = () => run("logout", undefined);
  const send = () => run("requestCode", { email: email.trim(), lang });
  const verify = (digits: string) => run("verifyCode", { email, code: digits });
  const counter = wait > 0 ? ` (${wait} s)` : "";
  return (
    <main>
      <header><a href="/"><Logo variant="coin" /></a></header>
      <section className="panel" aria-busy={busy}>
        {!state && (error ? <button onClick={() => run("session", undefined)}>{t("retry")}</button> : <p>{t("loading")}</p>)}
        {state?.stage === "guest" && <>
          {registering && <div className="portrait"><img src="/welcome.webp" alt="" /></div>}
          <h1>{t(registering ? "registerTitle" : "loginTitle")}</h1>
          <p>{t(registering ? "registerIntro" : "loginIntro")}</p>
          <form onSubmit={event => { event.preventDefault(); void send(); }}>
            <label>{t("email")}
              <input name="email" type="email" autoComplete="email" required maxLength={254}
                value={email} onChange={event => {
                  setEmail(event.target.value);
                  if (wait) countdown(0);
                  setError(undefined);
                }} placeholder="jana@example.com" />
            </label>
            <button disabled={busy || wait > 0}>{t("send")}{counter}</button>
          </form>
          {registering && <p className="offer">{t("offer", { price: offer.price, days: offer.days })}</p>}
          <a className="auth-switch" href={(registering ? "/login" : "/register") + location.search}>
            {t(registering ? "toLogin" : "toRegister")}
          </a>
        </>}
        {state?.stage === "code" && <>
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
        {state?.stage === "registration" && <RegistrationForm
          email={email} lang={lang} timezone={timezone} currency={offer.currency} busy={busy}
          cancel={logout} submit={input => run("register", { ...input, billingCurrency: offer.currency })} />}
        {state?.user && <>
          {detail && <a className="auth-switch" href="/">{t("home")}</a>}
          <h1>{detail ? t("bankDetail") : t("home")}</h1>
          <p>{state.user.name} · {state.user.email}</p>
          {detail && !banks.length &&
            <p>{t("missingBank")}</p>}
          {banks.map(bank => (
            <article key={bank.id}>
              <h2>{location.pathname === "/" ? <a href={"/bank/" + bank.id}>{bank.name}</a> : bank.name}</h2>
              <small>{bank.status === "readOnly" || !bank.validUntil
                ? t("readOnly")
                : t(bank.status, { date: formatDate(new Date(bank.validUntil), lang, timezone) })}</small>
              {bank.accounts.map(account => (
                <AccountHistory onExpired={expired} key={account.id} account={account} lang={lang} timezone={timezone} />
              ))}
              {!bank.accounts.length && <p>{t("empty")}</p>}
              {bank.isOwner && <BankAccess onExpired={expired} bank={bank} lang={lang} busy={busy} refresh={() => run("session", undefined)} />}
            </article>
          ))}
          {children}
          <button className="link" disabled={busy} onClick={logout}>{t("logout")}</button>
        </>}
        {error && <p className="error" role="alert">{t(error)}</p>}
      </section>
    </main>
  );
}
