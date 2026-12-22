import { AuthFailure } from "@kapesko/auth/browser";
import { useState } from "react";
import { history } from "./graphql/client";
import type { BankSummary, HistoryPage } from "@kapesko/graphql";
import { formatDate, formatMoney, type Locale } from "@kapesko/i18n";
import { useTranslation } from "@kapesko/i18n/react";

type Props = { account: BankSummary["accounts"][number]; lang: Locale; timezone: string; onExpired: () => void };

export function AccountHistory({ account, lang, timezone, onExpired }: Props) {
  const { t } = useTranslation("client");
  const [page, setPage] = useState<HistoryPage>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const money = (amount: string) => formatMoney(Number(amount) / 100, account.currency, lang);

  async function load() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const result = await history(account.id, page?.next ?? undefined);
      setPage({ entries: [...(page?.entries ?? []), ...result.entries], next: result.next });
    } catch (error) {
      if (error instanceof AuthFailure && error.code === "expired") return onExpired();
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return <>
    <div className="account"><span>{account.name}</span><strong>{money(account.balance)}</strong></div>
    <details className="history" onToggle={event => {
      if (event.currentTarget.open && !page) void load();
    }}>
      <summary>{t("history")}</summary>
      {page?.entries.map(entry => (
        <div className="entry" key={entry.id}>
          <span>{entry.name}<small>{formatDate(new Date(entry.occurredAt), lang, timezone)}</small></span>
          <span>{money(entry.amount)}</span>
        </div>
      ))}
      {page?.entries.length === 0 && <p>{t("emptyHistory")}</p>}
      {failed && <p role="alert">{t("unavailable")}</p>}
      {(loading || failed || page?.next) && (
        <button className="link" disabled={loading} onClick={load}>
          {t(loading ? "loading" : failed ? "retry" : "older")}
        </button>
      )}
    </details>
  </>;
}
