import { z } from "zod";

const envSchema = z.object({
  SMTP_FROM: z.email().default("noreply@kapesko.com"),
  SMTP_URL: z.string()
    .trim()
    .regex(/^smtps?:\/\//i)
    .pipe(z.url({ hostname: /.+/ })),
});

export const env = envSchema.parse(process.env);
