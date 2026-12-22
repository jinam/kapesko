import { AuthFailure } from "./auth";
import { useEffect, useRef, useState } from "react";
import { startCheckout } from "./graphql/client";
import type { BankSummary } from "@kapesko/graphql";
import { familyOffer, type Locale } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";

const query = new URLSearchParams(location.search);

export function BankAccess({ bank, lang, busy, refresh, onExpired }: {
  bank: BankSummary; lang: Locale; busy: boolean; refresh: () => void; onExpired: () => void;
}) {
  const { t } = useTranslation("client");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(false);
  const attempts = useRef(0);
  const payment = query.get("bank") === bank.id && query.get("payment");
  const returned = payment && payment === bank.lastCheckoutId;
  const confirmed = returned && bank.paymentStatus === "paid";
  const pending = bank.paymentStatus === "processing" || (returned && bank.paymentStatus === "open");
  const expiring = bank.status !== "readOnly" && bank.validUntil &&
    Date.parse(bank.validUntil) - Date.now() <= 14 * 86400000;

  useEffect(() => {
    if (payment && !pending) {
      const url = new URL(location.href);
      url.searchParams.delete("payment");
      history.replaceState(null, "", url);
    }
    if (!pending || busy || attempts.current >= 8) return;
    const timer = setTimeout(() => {
      attempts.current++;
      refresh();
    }, 2500);
    return () => clearTimeout(timer);
  }, [busy, pending, payment, refresh]);

  async function buy() {
    setOpening(true);
    setError(false);
    try {
      location.assign(await startCheckout(bank.id, lang));
    } catch (error) {
      if (error instanceof AuthFailure && error.code === "expired") return onExpired();
      setError(true);
      setOpening(false);
    }
  }

  return <div className="bank-access">
    {expiring && <strong>{t("expiring")}</strong>}
    {pending ? <>
      <p role="status">{t("pending")}</p>
      <button className="link" disabled={busy} onClick={refresh}>{t("refresh")}</button>
    </> : confirmed ? <p role="status">{t("confirmed")}</p> : <>
      {returned && bank.paymentStatus === "refunded" && <p role="status">{t("refunded")}</p>}
      {(payment === "cancelled" || (returned && bank.paymentStatus === "failed")) &&
        <p role="status">{t("cancelled")}</p>}
      <strong>{t("introPrice", { price: familyOffer(lang, bank.billingCurrency).price })}</strong>
      <p>{t("once")} {bank.status !== "readOnly" && t("remaining")}</p>
      {bank.checkoutEnabled && <button disabled={busy || opening} onClick={buy}>
        {t(opening ? "paying" : bank.status === "paid" ? "renew" : "buy")}
      </button>}
      {error && <p role="alert">{t("checkoutError")}</p>}
    </>}
    {bank.status === "paid" && <a href="https://support.link.com/topics/sold-through-link">{t("refund")}</a>}
  </div>;
}
