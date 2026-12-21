import nodemailer from "nodemailer";
import { env } from "../env.ts";

export const transport = nodemailer.createTransport(env.SMTP_URL, {
  from: "Kapesko <noreply@kapesko.cz>",
});
