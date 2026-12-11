import "server-only";
import { randomInt } from "node:crypto";
import { db } from "../db";
import { canSimulateCvu } from "../domain/guards";
import { addEvent, markOrderPaid } from "../orders";
import { token } from "../token";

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
/** ¿Se puede ofrecer CVU en esta tienda? Con proveedor simulado, solo en desarrollo o tiendas demo. */
type StoreDemoRef = { slug: string; isDemo: boolean };
export function simulationAllowed(store: StoreDemoRef) {
  return canSimulateCvu({ nodeEnv: process.env.NODE_ENV, demoSlugs: process.env.DEMO_STORE_SLUGS ?? "la-esquina", storeSlug: store.slug, isDemo: store.isDemo, providerSimulated: getCvuProvider().simulated });
}
export function cvuAvailableFor(store: StoreDemoRef) {
  return !getCvuProvider().simulated || simulationAllowed(store);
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
  const found = await db.order.findFirst({ where: { cvu: credit.cvu, paymentMethod: "CVU" } });
  if (!found) return { status: "unknown_cvu" as const };
  // Suma atómica: dos acreditaciones simultáneas no se pisan
  const order = await db.order.update({ where: { id: found.id }, data: { amountReceived: { increment: Math.max(0, credit.amount) } } });
  if (order.status === "CANCELED") {
    await addEvent(order.id, "payment", "Llegó una transferencia a un pedido cancelado. Revisá si hay que devolverla.");
    return { status: "canceled_order" as const, orderId: order.id };
  }
  if (order.paymentStatus === "APPROVED") return { status: "already_paid" as const };
  if (order.amountReceived >= order.total) {
    await markOrderPaid(order.id, "acreditación automática en CVU");
    return { status: "approved" as const, orderId: order.id };
  }
  await addEvent(order.id, "payment", `Acreditación parcial recibida. Falta pagar la diferencia.`);
  return { status: "partial" as const, orderId: order.id };
}
