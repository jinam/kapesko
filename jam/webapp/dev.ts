import { viteDev } from "@jinam/jam";
import { startApi } from "../../apps/api/src/server.ts";

export async function main() {
  process.env.NODE_ENV = "development";
  const api = startApi();
  try {
    await viteDev({
      root: "apps/webapp",
      server: {
        port: Number(new URL(process.env.APP_ORIGIN || "http://localhost:3100").port || 3100), strictPort: true,
        proxy: { "/api": "http://127.0.0.1:" + (process.env.API_PORT || 4000) },
      },
    });
  } catch (error) {
    api.close();
    throw error;
  }
}
