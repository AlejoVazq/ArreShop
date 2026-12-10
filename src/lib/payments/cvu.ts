import "server-only";
import { randomInt } from "node:crypto";
import { db } from "../db";
import { reconcileCvuPayment } from "../domain/payments";
import { addEvent, markOrderPaid } from "../orders";
import { token } from "../utils";

/**
 * Proveedor de CVU único por pedido.
 * Para conectar un proveedor real (un PSP que emita CVUs por API), implementá esta interfaz
 * y registrala en PROVIDERS. Su webhook tiene que terminar llamando a applyCvuCredit().
 */
export interface CvuProvider {
  name: string;
  simulated: boolean;
  createCharge(o: { orderId: string; amount: number; holder: string; description: string }): Promise<{ cvu: string; alias: string; expiresAt: Date; externalId: string }>;
}

const simulated: CvuProvider = {
  name: "Simulado",
  simulated: true,
  async createCharge() {
    const digits = Array.from({ length: 14 }, () => randomInt(10)).join("");
    return {
      cvu: `00000031${digits}`,
      alias: `pago.${token(4).toLowerCase().replace(/[^a-z0-9]/g, "x")}.demo`,
      expiresAt: new Date(Date.now() + 24 * 3600_000),
      externalId: `sim_${token(10)}`,
    };
  },
};

const PROVIDERS: Record<string, CvuProvider> = { simulated };

export function getCvuProvider(): CvuProvider {
  return PROVIDERS[process.env.CVU_PROVIDER || "simulated"] ?? simulated;
}
export function cvuProviderInfo() {
  const p = getCvuProvider();
  return { name: p.name, simulated: p.simulated };
}

/** Registra una acreditación recibida en un CVU y concilia el pedido. Idempotente por (provider, creditId). */
export async function applyCvuCredit(provider: string, credit: { creditId: string; cvu: string; amount: number; raw?: unknown }) {
  try {
    await db.cvuCredit.create({ data: { provider, externalId: credit.creditId, cvu: credit.cvu, amount: credit.amount, raw: (credit.raw ?? undefined) as never } });
  } catch {
    return { status: "duplicate" as const };
  }
  const order = await db.order.findFirst({ where: { cvu: credit.cvu, paymentMethod: "CVU" } });
  if (!order) return { status: "unknown_cvu" as const };
  const r = reconcileCvuPayment(order, credit.amount);
  if (r.action === "ignore") return { status: "already_paid" as const };
  await db.order.update({ where: { id: order.id }, data: { amountReceived: r.amountReceived } });
  if (r.action === "approve") {
    await markOrderPaid(order.id, "acreditación automática en CVU");
    return { status: "approved" as const, orderId: order.id };
  }
  await addEvent(order.id, "payment", `Acreditación parcial recibida. Falta pagar la diferencia.`);
  return { status: "partial" as const, orderId: order.id };
}
