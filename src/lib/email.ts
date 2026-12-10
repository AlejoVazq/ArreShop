import "server-only";
import nodemailer from "nodemailer";

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

/** Envía un email. Sin SMTP configurado lo muestra en la consola. Nunca rompe el flujo. */
export async function sendEmail(to: string, subject: string, text: string, fromName?: string) {
  const t = getTransport();
  if (!t) {
    console.log(`\n[email] Para: ${to}\nAsunto: ${subject}\n${text}\n`);
    return;
  }
  try {
    const from = process.env.SMTP_FROM || "no-reply@localhost";
    await t.sendMail({ from: fromName ? `${fromName} <${from.replace(/.*<|>.*/g, "")}>` : from, to, subject, text });
  } catch (e) {
    console.error("[email] error", e);
  }
}
