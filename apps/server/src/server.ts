import Fastify, { LogController } from "fastify";
import { pageRoutes } from "./routes/pages.ts";

export async function startServer() {
  const port = Number(process.env.PORT ?? 3000);
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL || "info" },
    logController: new LogController({ disableRequestLogging: true }),
  });
  try {
    await pageRoutes(app);
    await app.listen({ port, host: "127.0.0.1" });
    return app;
  } catch (error) {
    await app.close();
    if ((error as NodeJS.ErrnoException).code === "EADDRINUSE") {
      throw new Error(`Port ${port} je obsazený. Zkontrolujte, zda už běží Kapesko, nebo změňte PORT.`);
    }
    throw error;
  }
}
