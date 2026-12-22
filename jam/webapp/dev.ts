import { viteDev } from "@jinam/jam";

export async function main() {
  process.env.NODE_ENV = "development";
  await viteDev({ root: "apps/webapp", server: { port: 3001 } });
}
