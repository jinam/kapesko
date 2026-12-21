import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string()
    .trim()
    .regex(/^postgres(ql)?:\/\//i)
    .pipe(z.url({ hostname: /.+/ })),
});

export const env = envSchema.parse(process.env);
