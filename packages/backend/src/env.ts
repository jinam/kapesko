import { z } from "zod";

const envSchema = z.object({
  SMTP_URL: z.string()
    .trim()
    .regex(/^smtps?:\/\//i)
    .pipe(z.url({ hostname: /.+/ })),
});

export const env = envSchema.parse(process.env);
