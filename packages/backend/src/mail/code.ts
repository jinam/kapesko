import { transport } from "./transport.ts";

import type { Locale } from "@kapesko/i18n";
import { backendMessages } from "@kapesko/i18n/backend";

export async function sendCode(to: string, code: string, lang: Locale) {
  const t = backendMessages(lang);
  const subject = t("code.subject");
  const heading = t("code.heading");
  const description = t("code.description");
  await transport.sendMail({
    to, subject,
    text: `${heading}: ${code}\n\n${description}`,
    html: `<div lang="${lang}" style="font:17px/1.5 system-ui,sans-serif;color:#142f2b;max-width:460px;margin:auto;padding:28px">
      <strong style="font-size:24px;color:#007580">Kapesko</strong>
      <h1 style="font-size:22px">${heading}</h1>
      <p style="font-size:32px;font-weight:bold;letter-spacing:5px;background:#d6f4f3;padding:16px;text-align:center;border-radius:16px">${code}</p>
      <p>${description}</p></div>`,
  });
}
