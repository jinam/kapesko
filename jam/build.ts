import { main as generateLogos } from "./logo/generate.ts";
import { main as website } from "./website/build.ts";
import { main as server } from "./server/build.ts";

export async function main() {
  await generateLogos();
  await website();
  await server();
}
