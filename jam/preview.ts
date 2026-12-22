import { createRequire } from "node:module";
import { resolveDist } from "@jinam/jam";

export async function main() {
  process.env.NODE_ENV = "development";
  const serverPath = resolveDist("server/server.cjs");
  const { startServer } = createRequire(serverPath)(serverPath);
  await startServer();
}
