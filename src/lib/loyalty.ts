import "server-only";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { hmac } from "./crypto";
import { sendEmail, storeSender } from "./email";
import { loyaltyConfig, pointsEarned, type LoyaltyConfig } from "./domain/loyalty";

type Tx = Prisma.TransactionClient;

export class LoyaltyError extends Error {}

const CODE_TTL = 15 * 60_000;
const TOKEN_TTL = 30 * 60_000;
const MAX_ATTEMPTS = 5;
const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const normEmail = (e: string) => e.trim().toLowerCase();
const addMonths = (d: Date, m: number) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };
export const pointsExpiry = (cfg: LoyaltyConfig, now = new Date()) => (cfg.expiryMonths ? addMonths(now, cfg.expiryMonths) : null);

/** Cuenta de puntos del cliente (la crea si no existe), con un código de referido único. */
export async function accountFor(tx: Tx, storeId: string, customerId: string) {
  const found = await tx.loyaltyAccount.findUnique({ where: { customerId } });
  if (found) return found;
  for (let i = 0; ; i++) {
    const referralCode = Array.from(randomBytes(7), (b) => ABC[b % ABC.length]).join("");
    if (await tx.loyaltyAccount.findUnique({ where: { referralCode } })) {
      if (i > 5) throw new Error("No se pudo generar un código de referido");
      continue;
    }
    return tx.loyaltyAccount.create({ data: { storeId, customerId, referralCode } });
  }
}

const codeHash = (storeId: string, email: string, code: string) => hmac(`loyalty-code:${storeId}:${email}:${code}`);

/** Manda un código de 6 dígitos (vence en 15 min) a un cliente de la tienda. Responde igual exista o no el cliente. */
export async function requestLoyaltyCode(storeSlug: string, rawEmail: string): Promise<void> {
  const email = normEmail(rawEmail);
  const store = await db.store.findUnique({ where: { slug: storeSlug }, select: { id: true, name: true, status: true, loyalty: true, primaryColor: true, email: true } });
  if (!store || store.status !== "ACTIVE" || !loyaltyConfig(store.loyalty).enabled) return;
  const customer = await db.customer.findUnique({ where: { storeId_email: { storeId: store.id, email } }, select: { id: true } });
  if (!customer) return;
  // Hasta 3 códigos cada 15 minutos por email.
  if ((await db.loyaltyCode.count({ where: { storeId: store.id, email, createdAt: { gt: new Date(Date.now() - CODE_TTL) } } })) >= 3) return;
  await db.loyaltyCode.updateMany({ where: { storeId: store.id, email, usedAt: null }, data: { usedAt: new Date() } });
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.loyaltyCode.create({ data: { storeId: store.id, email, codeHash: codeHash(store.id, email, code), expiresAt: new Date(Date.now() + CODE_TTL) } });
  await sendEmail(email, `${store.name}: tu código es ${code}`, `Tu código para ver y usar tus puntos en ${store.name} es:\n\n${code}\n\nVence en 15 minutos. Si no lo pediste, ignorá este mensaje.`, storeSender(store));
}

function signToken(storeId: string, email: string) {
  const body = Buffer.from(JSON.stringify({ s: storeId, e: email, x: Date.now() + TOKEN_TTL })).toString("base64url");
  return `${body}.${hmac(`loyalty-token:${body}`)}`;
}

/** Email del cliente si el token de canje es válido para esta tienda. */
export function verifyRedeemToken(token: string | undefined, storeId: string): string | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const want = Buffer.from(hmac(`loyalty-token:${body}`));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { s: string; e: string; x: number };
    return p.s === storeId && p.x > Date.now() ? p.e : null;
  } catch {
    return null;
  }
}

/** Valida el código: devuelve el saldo, el link de referido y un token de canje de 30 minutos. */
export async function verifyLoyaltyCode(storeSlug: string, rawEmail: string, code: string): Promise<{ balance: number; token: string; referralCode: string }> {
  const email = normEmail(rawEmail);
  const store = await db.store.findUnique({ where: { slug: storeSlug }, select: { id: true, loyalty: true } });
  if (!store || !loyaltyConfig(store.loyalty).enabled) throw new LoyaltyError("Esta tienda no tiene programa de puntos");
  const row = await db.loyaltyCode.findFirst({ where: { storeId: store.id, email, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!row) throw new LoyaltyError("El código venció o ya se usó. Pedí uno nuevo.");
  // Se reserva el intento antes de comparar, en un solo UPDATE condicional: así varios pedidos
  // simultáneos no pueden leer el mismo contador y comparar más de MAX_ATTEMPTS veces.
  const slot = await db.loyaltyCode.updateMany({ where: { id: row.id, usedAt: null, attempts: { lt: MAX_ATTEMPTS } }, data: { attempts: { increment: 1 } } });
  if (slot.count !== 1) throw new LoyaltyError("El código venció o ya se usó. Pedí uno nuevo.");
  const want = Buffer.from(row.codeHash);
  const got = Buffer.from(codeHash(store.id, email, code.trim()));
  if (want.length !== got.length || !timingSafeEqual(want, got)) throw new LoyaltyError("El código no es correcto");
  const used = await db.loyaltyCode.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  if (used.count !== 1) throw new LoyaltyError("El código venció o ya se usó. Pedí uno nuevo.");
  const customer = await db.customer.findUniqueOrThrow({ where: { storeId_email: { storeId: store.id, email } } });
  const acc = await db.$transaction((tx) => accountFor(tx, store.id, customer.id));
  return { balance: acc.balance, token: signToken(store.id, email), referralCode: acc.referralCode };
}

/** Descuenta puntos en la misma transacción del pedido. Si no alcanzan (o otro canje se los llevó), tira LoyaltyError. */
export async function redeemInTx(tx: Tx, accountId: string, points: number, orderId: string | null) {
  if (points <= 0) return;
  const r = await tx.loyaltyAccount.updateMany({ where: { id: accountId, balance: { gte: points } }, data: { balance: { decrement: points } } });
  if (r.count !== 1) throw new LoyaltyError("No te alcanzan los puntos");
  await tx.loyaltyEntry.create({ data: { accountId, delta: -points, type: "REDEEM", orderId } });
}

async function credit(tx: Tx, accountId: string, delta: number, data: Omit<Prisma.LoyaltyEntryUncheckedCreateInput, "accountId" | "delta">) {
  await tx.loyaltyAccount.update({ where: { id: accountId }, data: { balance: { increment: delta } } });
  await tx.loyaltyEntry.create({ data: { accountId, delta, ...data } });
}

/** Al pasar a pagado: suma puntos al cliente y, si es su primer pedido pagado y vino referido, el bonus al que lo invitó. Idempotente. */
export async function earnForOrder(tx: Tx, orderId: string) {
  const o = await tx.order.findUnique({ where: { id: orderId }, include: { store: { select: { loyalty: true } } } });
  if (!o || !o.customerId) return;
  const cfg = loyaltyConfig(o.store.loyalty);
  if (!cfg.enabled) return;
  const acc = await accountFor(tx, o.storeId, o.customerId);
  const expiresAt = pointsExpiry(cfg);
  if (!(await tx.loyaltyEntry.findFirst({ where: { orderId, type: "EARN" } }))) {
    const pts = pointsEarned(o.total - o.shippingCost, cfg);
    if (pts > 0) await credit(tx, acc.id, pts, { type: "EARN", orderId, expiresAt });
  }
  if (o.referralCode && cfg.referralBonus > 0 && !(await tx.loyaltyEntry.findFirst({ where: { orderId, type: "REFERRAL" } }))) {
    const referrer = await tx.loyaltyAccount.findFirst({ where: { referralCode: o.referralCode, storeId: o.storeId } });
    const paidBefore = await tx.order.count({ where: { customerId: o.customerId, paymentStatus: "APPROVED", id: { not: orderId } } });
    if (referrer && referrer.customerId !== o.customerId && paidBefore === 0) {
      await credit(tx, referrer.id, cfg.referralBonus, { type: "REFERRAL", orderId, expiresAt, note: `Invitó a ${o.contactName}` });
      if (!acc.referredById) await tx.loyaltyAccount.update({ where: { id: acc.id }, data: { referredById: referrer.id } });
    }
  }
}

/** Al cancelar: devuelve lo canjeado y saca lo ganado (y el bonus de referido), sin dejar saldos negativos. Idempotente. */
export async function reverseForOrder(tx: Tx, orderId: string) {
  if (await tx.loyaltyEntry.findFirst({ where: { orderId, type: "REVERSAL" } })) return;
  const entries = await tx.loyaltyEntry.findMany({ where: { orderId, type: { in: ["EARN", "REFERRAL", "REDEEM"] } }, orderBy: { delta: "asc" } });
  // Primero se devuelve lo canjeado (deltas negativos) y después se saca lo ganado.
  for (const e of entries) {
    if (e.delta < 0) await credit(tx, e.accountId, -e.delta, { type: "REVERSAL", orderId, note: "Pedido cancelado: se devuelven los puntos usados" });
  }
  for (const e of entries) {
    if (e.delta <= 0) continue;
    const { balance } = await tx.loyaltyAccount.findUniqueOrThrow({ where: { id: e.accountId }, select: { balance: true } });
    const take = Math.min(e.delta, balance);
    if (take > 0) await credit(tx, e.accountId, -take, { type: "REVERSAL", orderId, note: "Pedido cancelado: se descuentan los puntos ganados" });
  }
}

/**
 * Vence los puntos ganados cuya fecha pasó y que no se usaron. Se asume que cada consumo usa primero los puntos más viejos:
 * lo que vence = ganado ya vencido − consumido − ya vencido antes (nunca más que el saldo). Idempotente.
 */
export async function expirePoints(now: Date): Promise<{ processed: number }> {
  const due = await db.loyaltyEntry.findMany({ where: { type: { in: ["EARN", "REFERRAL"] }, expiresAt: { lte: now } }, distinct: ["accountId"], select: { accountId: true } });
  let processed = 0;
  for (const { accountId } of due) {
    const n = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "LoyaltyAccount" WHERE id = ${accountId} FOR UPDATE`;
      const all = await tx.loyaltyEntry.findMany({ where: { accountId }, select: { delta: true, type: true, expiresAt: true } });
      let expiredCredits = 0, consumed = 0, alreadyExpired = 0;
      for (const e of all) {
        if ((e.type === "EARN" || e.type === "REFERRAL") && e.delta > 0 && e.expiresAt && e.expiresAt <= now) expiredCredits += e.delta;
        else if (e.type === "EXPIRE") alreadyExpired -= e.delta;
        else if (e.delta < 0) consumed -= e.delta;
        else if (e.type === "REVERSAL") consumed -= e.delta; // devolución de un canje: deja de contar como consumo
      }
      const { balance } = await tx.loyaltyAccount.findUniqueOrThrow({ where: { id: accountId }, select: { balance: true } });
      const amount = Math.min(balance, Math.max(0, expiredCredits - Math.max(0, consumed) - alreadyExpired));
      if (amount <= 0) return 0;
      await credit(tx, accountId, -amount, { type: "EXPIRE", note: "Puntos vencidos" });
      return 1;
    });
    processed += n;
  }
  return { processed };
}

/** Ajuste manual desde el panel (con nota). Una resta nunca deja el saldo negativo. */
export async function adjustPoints(storeId: string, accountId: string, delta: number, note: string) {
  if (!Number.isInteger(delta) || delta === 0) throw new LoyaltyError("Poné una cantidad de puntos distinta de cero");
  await db.$transaction(async (tx) => {
    const r = await tx.loyaltyAccount.updateMany({
      where: { id: accountId, storeId, ...(delta < 0 ? { balance: { gte: -delta } } : {}) },
      data: { balance: { increment: delta } },
    });
    if (r.count !== 1) {
      const exists = await tx.loyaltyAccount.count({ where: { id: accountId, storeId } });
      throw new LoyaltyError(exists ? "No podés restar más puntos que el saldo" : "Cliente no encontrado");
    }
    await tx.loyaltyEntry.create({ data: { accountId, delta, type: "ADJUST", note: note.slice(0, 200) || null } });
  });
}
