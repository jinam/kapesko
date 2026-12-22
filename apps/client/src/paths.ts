import { paths } from "@kapesko/utils";

const bankPrefix = `${paths.app}/bank/`;

export function bankPath(id: string) {
  return bankPrefix + encodeURIComponent(id);
}

export function bankIdFromPath(pathname: string) {
  if (!pathname.startsWith(bankPrefix)) return;
  const id = pathname.slice(bankPrefix.length);
  if (!id || id.includes("/")) return;
  try {
    return decodeURIComponent(id);
  } catch {
    return undefined;
  }
}
