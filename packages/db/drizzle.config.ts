const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL is required.");
}

export default {
  dialect: "postgresql",
  schema: "packages/db/src/schema/index.ts",
  out: "packages/db/migrations",
  dbCredentials: { url },
};
