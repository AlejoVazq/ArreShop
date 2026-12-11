import type { OrderStatus, Store } from "@prisma/client";
import { db } from "./db";
import bcrypt from "bcryptjs";
import { token } from "./token";
import { addSampleProducts, createStoreFor } from "./store-setup";

/** Email del dueño oculto de una demo. No se muestra ni se usa para entrar: el superadmin entra por impersonación. */
export const demoOwnerEmail = (slug: string) => `demo+${slug}@mitienda.local`;

export type DemoInput = {
  name: string; slug: string; vertical: string; primaryColor?: string; logoUrl?: string | null;
  whatsapp?: string | null; address?: string | null; city?: string | null; note?: string | null;
};

const SAMPLE_BUYERS = [
  { name: "Lucía Fernández", email: "lucia@ejemplo.com", phone: "2478 40 1122", status: "PENDING" as OrderStatus, paid: false },
  { name: "Martín Gómez", email: "martin@ejemplo.com", phone: "2478 41 3344", status: "PAID" as OrderStatus, paid: true },
  { name: "Sofía Ruiz", email: "sofia@ejemplo.com", phone: "2478 42 5566", status: "DELIVERED" as OrderStatus, paid: true },
];

/** 3 pedidos de ejemplo en estados distintos, con productos de la tienda. No mueven stock ni mandan mails. */
async function addSampleOrders(storeId: string) {
  const products = await db.product.findMany({ where: { storeId }, include: { variants: true, images: { take: 1 } }, orderBy: { createdAt: "asc" }, take: 6 });
  if (!products.length) return;
  for (const [i, b] of SAMPLE_BUYERS.entries()) {
    const picks = [products[(i * 2) % products.length], products[(i * 2 + 1) % products.length]];
    const items = picks.map((p, k) => ({ p, v: p.variants[0], qty: k + 1 }));
    const subtotal = items.reduce((s, it) => s + (it.v?.price ?? it.p.price) * it.qty, 0);
    const { orderCounter } = await db.store.update({ where: { id: storeId }, data: { orderCounter: { increment: 1 } }, select: { orderCounter: true } });
    const customer = await db.customer.upsert({
      where: { storeId_email: { storeId, email: b.email } },
      update: {},
      create: { storeId, name: b.name, email: b.email, phone: b.phone },
    });
    await db.order.create({
      data: {
        storeId, number: orderCounter, publicToken: token(16), customerId: customer.id, status: b.status,
        contactName: b.name, contactEmail: b.email, contactPhone: b.phone,
        shippingType: "PICKUP", shippingLabel: "Retiro en el local",
        subtotal, total: subtotal, paymentMethod: "TRANSFER", paymentRef: `P${orderCounter}`,
        paymentStatus: b.paid ? "APPROVED" : "PENDING", amountReceived: b.paid ? subtotal : 0,
        paidAt: b.paid ? new Date(Date.now() - (3 - i) * 3600_000) : null,
        createdAt: new Date(Date.now() - (3 - i) * 5 * 3600_000),
        items: { create: items.map((it) => ({ productId: it.p.id, variantId: it.v?.id, name: it.p.name, variantTitle: it.v?.title || null, imageUrl: it.p.images[0]?.url ?? null, unitPrice: it.v?.price ?? it.p.price, quantity: it.qty })) },
        events: { create: [{ type: "created", message: "Pedido de ejemplo de la demo" }] },
      },
    });
  }
}

/** Tienda de demostración con dueño oculto, muestras del rubro y pedidos de ejemplo. Lista para cobrar por transferencia y retiro. */
export async function createDemoStore(input: DemoInput): Promise<Store> {
  const owner = await db.user.create({
    data: { name: `Demo ${input.name}`, email: demoOwnerEmail(input.slug), passwordHash: await bcrypt.hash(token(24), 10) },
  });
  const store = await createStoreFor({
    ownerId: owner.id, name: input.name, slug: input.slug, vertical: input.vertical, whatsapp: input.whatsapp ?? null,
    withSamples: true, primaryColor: input.primaryColor, logoUrl: input.logoUrl ?? null,
  });
  const updated = await db.store.update({
    where: { id: store.id },
    data: {
      isDemo: true, demoNote: input.note ?? null, onboardingDone: true,
      transferEnabled: true, transferAlias: "demo.mitienda", transferHolder: input.name, cashEnabled: true,
      pickupEnabled: true, pickupAddress: input.address ?? null, city: input.city ?? null, address: input.address ?? null,
    },
  });
  await addSampleOrders(store.id);
  return updated;
}

async function requireDemo(storeId: string) {
  const s = await db.store.findUnique({ where: { id: storeId } });
  if (!s?.isDemo) throw new Error("Esa tienda no es una demo");
  return s;
}

/** Vuelve la demo a su estado inicial: borra pedidos, clientes, cupones, productos y categorías, y recrea muestras y pedidos. */
export async function resetDemoStore(storeId: string): Promise<void> {
  const s = await requireDemo(storeId);
  await db.$transaction([
    db.order.deleteMany({ where: { storeId } }), // ítems y eventos caen en cascada
    db.cvuCredit.deleteMany({ where: { cvu: { in: (await db.order.findMany({ where: { storeId, cvu: { not: null } }, select: { cvu: true } })).map((o) => o.cvu!) } } }),
    db.customer.deleteMany({ where: { storeId } }),
    db.coupon.deleteMany({ where: { storeId } }),
    db.product.deleteMany({ where: { storeId } }), // variantes, fotos, opciones y movimientos de stock en cascada
    db.category.deleteMany({ where: { storeId } }),
    db.store.update({ where: { id: storeId }, data: { orderCounter: 1000 } }),
  ]);
  await addSampleProducts(storeId, s.vertical);
  await addSampleOrders(storeId);
}

/** Borra la demo y su dueño oculto. */
export async function deleteDemoStore(storeId: string): Promise<void> {
  const s = await requireDemo(storeId);
  await db.$transaction([
    db.store.delete({ where: { id: storeId } }),
    db.user.deleteMany({ where: { id: s.ownerId, email: demoOwnerEmail(s.slug) } }),
  ]);
}

/** Valida que un superadmin pueda entrar al panel de una demo y lo registra. Devuelve el id del dueño demo para abrir su sesión. */
export async function demoOwnerForImpersonation(superadminId: string, storeId: string): Promise<string> {
  const actor = await db.user.findUnique({ where: { id: superadminId } });
  if (actor?.role !== "SUPERADMIN") throw new Error("Solo el superadmin puede entrar a una demo");
  const s = await requireDemo(storeId);
  await db.auditLog.create({ data: { actorId: superadminId, action: "demo.impersonate", storeId, detail: s.slug } });
  return s.ownerId;
}
