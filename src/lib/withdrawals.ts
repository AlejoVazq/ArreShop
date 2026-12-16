import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { sendEmail, storeSender } from "./email";
import { appUrl } from "./utils";

const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I
const newCode = () => "A-" + Array.from({ length: 7 }, () => ABC[randomInt(ABC.length)]).join("");
const PER_HOUR = 5;

export const withdrawalSchema = z.object({
  name: z.string().trim().min(2, "Poné tu nombre y apellido").max(120),
  email: z.string().trim().toLowerCase().email("Revisá tu email"),
  phone: z.string().trim().max(40).optional(),
  orderNumber: z.string().trim().transform((s) => s.replace(/^#/, "")).refine((s) => s === "" || /^\d{1,9}$/.test(s), "El número de pedido lleva solo números"),
  reason: z.string().trim().max(1000).optional(),
});

/** Registra el pedido de devolución y devuelve el código de trámite. Nunca dice si el número de pedido existe. */
export async function requestWithdrawal(slug: string, raw: unknown): Promise<{ error: string } | { code: string }> {
  const p = withdrawalSchema.safeParse(raw);
  if (!p.success) return { error: p.error.issues[0].message };
  const s = await db.store.findUnique({ where: { slug }, include: { owner: { select: { email: true } } } });
  if (!s) return { error: "La tienda no existe" };
  const since = new Date(Date.now() - 3600_000);
  if ((await db.withdrawal.count({ where: { storeId: s.id, email: p.data.email, createdAt: { gt: since } } })) >= PER_HOUR)
    return { error: "Ya recibimos varios pedidos tuyos. El comercio te va a contactar." };
  const code = newCode();
  const orderNumber = p.data.orderNumber ? Number(p.data.orderNumber) : null;
  await db.withdrawal.create({ data: { storeId: s.id, code, name: p.data.name, email: p.data.email, phone: p.data.phone || null, orderNumber, reason: p.data.reason || null } });
  await sendEmail(p.data.email, `${s.name}: recibimos tu pedido de arrepentimiento`, `Hola ${p.data.name}!\n\nRecibimos tu pedido. Tu código de trámite es ${code}. El comercio te va a contactar para coordinar la devolución.\n\n${s.name}`, storeSender(s));
  await sendEmail(s.email || s.owner.email, `Arrepentimiento de compra ${code}`, `${p.data.name} (${p.data.email}) quiere devolver ${orderNumber ? `el pedido #${orderNumber}` : "una compra"}.\n\nMiralo acá: ${appUrl("/admin/arrepentimientos")}`);
  return { code };
}
