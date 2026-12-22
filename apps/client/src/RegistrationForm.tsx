import { useState } from "react";
import type { ChildInput, Registration } from "@kapesko/graphql";
import { useTranslation } from "@kapesko/i18n/react";

type Props = Pick<Registration, "email" | "lang" | "timezone" | "currency"> & {
  busy: boolean;
  cancel(): void;
  submit(input: Registration): void;
};
const amount = { inputMode: "decimal", pattern: "[0-9]{1,9}([.,][0-9]{1,2})?", placeholder: "0" } as const;
const person = { required: true, maxLength: 100, pattern: ".*\\S.*" };

export function RegistrationForm({ busy, cancel, submit, ...initial }: Props) {
  const { t } = useTranslation("client");
  const [profile, setProfile] = useState({ ...initial, name: "", bank: "" });
  const [second, setSecond] = useState(false);
  const [child, setChild] = useState<ChildInput>({
    name: "", opening: "", allowance: "", frequency: "weekly", interest: "",
  });
  return <>
    <small className="step">{t("step", { step: second ? 2 : 1 })}</small>
    <h1>{t(second ? "child" : "profile")}</h1>
    {!second ? <>
      <p>{initial.email}</p>
      <form key="profile" onSubmit={event => { event.preventDefault(); setSecond(true); }}>
        <label>{t("parent")}
          <input {...person} autoComplete="name" value={profile.name}
            onChange={event => setProfile({ ...profile, name: event.target.value })} />
        </label>
        <label>{t("bank")}
          <input {...person} placeholder={t("example")} value={profile.bank}
            onChange={event => setProfile({ ...profile, bank: event.target.value })} />
        </label>
        <label>{t("currency")}
          <select value={profile.currency} onChange={event => setProfile({ ...profile, currency: event.target.value })}>
            {["CZK", "EUR", "USD", "GBP"].map(code => <option key={code}>{code}</option>)}
          </select>
        </label>
        <button disabled={busy}>{t("next")}</button>
      </form>
      <button className="link" disabled={busy} onClick={cancel}>{t("change")}</button>
    </> : <>
      <p>{t("optional")}</p>
      <form key="child" onSubmit={event => { event.preventDefault(); submit({ ...profile, child }); }}>
        <label>{t("childName")}
          <input {...person} autoComplete="off" value={child.name}
            onChange={event => setChild({ ...child, name: event.target.value })} />
        </label>
        <label>{t("opening")} ({profile.currency})
          <input {...amount} value={child.opening} onChange={event => setChild({ ...child, opening: event.target.value })} />
        </label>
        <div className="pair">
          <label>{t("allowance")} ({profile.currency})
            <input {...amount} value={child.allowance} onChange={event => setChild({ ...child, allowance: event.target.value })} />
          </label>
          <label>{t("frequency")}
            <select value={child.frequency} onChange={event =>
              setChild({ ...child, frequency: event.target.value === "weekly" ? "weekly" : "monthly" })}>
              <option value="weekly">{t("weekly")}</option>
              <option value="monthly">{t("monthly")}</option>
            </select>
          </label>
        </div>
        <label>{t("interest")}
          <input {...amount} value={child.interest} onChange={event => setChild({ ...child, interest: event.target.value })} />
        </label>
        <button disabled={busy}>{t("create")}</button>
      </form>
      <button className="link" disabled={busy} onClick={() => submit(profile)}>{t("skip")}</button>
      <button className="link" disabled={busy} onClick={() => setSecond(false)}>{t("back")}</button>
    </>}
  </>;
}
