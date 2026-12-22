import { main as startWebsite } from "./website/dev.ts";
import { main as startWebappWithServer } from "./webapp/dev.ts";

export async function main() {
  // Avoid leaving a Vite process running if the API port is occupied.
  await startWebappWithServer();
  await startWebsite();
}
