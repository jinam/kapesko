import { env } from "./src/env.ts";

export default {
  dialect: "postgresql",
  schema: "packages/db/src/schema/index.ts",
  out: "packages/db/migrations",
  dbCredentials: { url: env.DATABASE_URL },
};
