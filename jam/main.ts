import { main as startWebsite } from "./website/dev.ts";
import { main as startClientWithServer } from "./client/dev.ts";

export async function main() {
  // Avoid leaving a Vite process running if the API port is occupied.
  await startClientWithServer();
  await startWebsite();
}
