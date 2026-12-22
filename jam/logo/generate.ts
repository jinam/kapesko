import { mkdir, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LogoSymbol } from "../../packages/ui/src/index.ts";

const directory = "packages/ui/assets";

export function renderLogos() {
  return (["symbol", "favicon"] as const).map((variant) => {
    const svg = renderToStaticMarkup(createElement(LogoSymbol, { variant }));
    const path = variant === "favicon" ? "apps/website/public/favicon.svg" : `${directory}/${variant}.svg`;
    return { path, svg: svg + "\n" };
  });
}

export async function main() {
  await mkdir(directory, { recursive: true });
  for (const { path, svg } of renderLogos()) await writeFile(path, svg);
}
