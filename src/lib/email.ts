import "server-only";
import nodemailer from "nodemailer";
import { BRAND } from "./brand";
import { emailHtml } from "./domain/email-html";

/** Sin servidor de correo los mails no salen: las pantallas que dependen de uno tienen que decirlo. */
export const emailConfigured = () => !!process.env.SMTP_HOST;

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: [465, 2465].includes(Number(process.env.SMTP_PORT)),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

export type Sender = { name: string; color?: string; /** A dónde llegan las respuestas. */ replyTo?: string | null };

/** Remitente de una tienda: su nombre, su color y su email para las respuestas. */
export const storeSender = (s: { name: string; primaryColor: string; email: string | null }): Sender => ({ name: s.name, color: s.primaryColor, replyTo: s.email });

/** Envía un email. Sin SMTP configurado lo muestra en la consola. Nunca rompe el flujo. */
export async function sendEmail(to: string, subject: string, text: string, sender: Sender = { name: BRAND.name }) {
  if (!to) return; // venta de mostrador sin email
  // Direcciones inventadas (pruebas y datos de muestra): rebotarían y ensuciarían la reputación del remitente.
  const fake = /@((example|ejemplo)\.(com|org|net)|.*\.(local|test|example|invalid))$/i.test(to);
  const t = fake ? null : getTransport();
  if (!t) {
    console.log(`\n[email] Para: ${to}\nAsunto: ${subject}\n${text}\n`);
    return;
  }
  try {
    const address = (process.env.SMTP_FROM || "no-reply@localhost").replace(/.*<|>.*/g, "");
    await t.sendMail({
      from: { name: sender.name, address }, to, subject: subject.replace(/[\r\n]+/g, " "), text,
      html: emailHtml({ name: sender.name, color: sender.color ?? "#14161b", text }),
      ...(sender.replyTo ? { replyTo: sender.replyTo } : {}),
    });
  } catch (e) {
    console.error("[email] error", e instanceof Error ? e.message : e);
  }
}
