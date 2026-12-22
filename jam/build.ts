import { main as website } from "./website/build.ts";
import { main as client } from "./client/build.ts";
import { main as server } from "./server/build.ts";

export async function main() {
  await website();
  await client();
  await server();
}
