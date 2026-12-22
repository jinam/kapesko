import { viteDev } from "@jinam/jam";
import { startServer } from "../../apps/server/src/server.ts";

export async function main() {
  process.env.NODE_ENV = "development";
  const server = await startServer();
  try {
    await viteDev({
      root: "apps/client",
      server: {
        port: Number(new URL(process.env.APP_ORIGIN || "http://localhost:3100").port || 3100), strictPort: true,
        proxy: { "/api": "http://127.0.0.1:" + (process.env.API_PORT || 4000) },
      },
    });
  } catch (error) {
    server.close();
    throw error;
  }
}
