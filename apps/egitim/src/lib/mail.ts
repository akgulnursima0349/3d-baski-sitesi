import "server-only";
import nodemailer from "nodemailer";
import { env } from "./env";

/** SMTP tanımlı değilse e-posta yerel geliştirmede sunucu günlüğüne yazılır. */
export async function sendMail(to: string, subject: string, text: string) {
  if (!env.SMTP_URL) {
    if (process.env.NODE_ENV === "production" && process.env.DEPLOY_ENV === "production") throw new Error("SMTP_URL tanımlı değil");
    console.info(`[e-posta] ${to} · ${subject}\n${text}`);
    return;
  }
  const t = nodemailer.createTransport(env.SMTP_URL);
  await t.sendMail({ from: env.MAIL_FROM, to, subject, text });
}
