import "server-only";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { bundleStock } from "./domain/bundles";
import { variantImage } from "./domain/colors";
import { formatARS } from "./domain/money";
import { transferRef } from "./domain/payments";
import { earnForOrder } from "./loyalty";
import { applyStockChange } from "./stock";

export const saleSchema = z.object({
  /** Lo genera la pantalla una sola vez: si el botón se toca dos veces, la venta no se duplica. */
  key: z.string().regex(/^[A-Za-z0-9_-]{24,64}$/),
  items: z.array(z.object({ variantId: z.string(), qty: z.number().int().min(1).max(999), price: z.number().int().min(0).max(1_000_000_000) })).min(1, "Agregá al menos un producto").max(100),
  channel: z.enum(["COUNTER", "WHATSAPP"]),
  paymentMethod: z.enum(["CASH", "TRANSFER", "CARD"]),
  paid: z.boolean(),
  delivered: z.boolean(),
  discount: z.number().int().min(0).default(0),
  shippingCost: z.number().int().min(0).default(0),
  address: z.string().trim().max(200).default(""),
  city: z.string().trim().max(100).default(""),
  name: z.string().trim().max(120).default(""),
  phone: z.string().trim().max(40).default(""),
  email: z.string().trim().toLowerCase().max(160).refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "Revisá el email").default(""),
  note: z.string().trim().max(500).default(""),
});
export type SaleInput = z.input<typeof saleSchema>;
export class SaleError extends Error {}

/** Venta cargada a mano: descuenta stock igual que una compra en la tienda, con los precios que puso el comercio. No manda mails. */
export async function placeCounterSale(storeId: string, raw: SaleInput): Promise<{ orderId: string; number: number }> {
  const parsed = saleSchema.safeParse(raw);
  if (!parsed.success) throw new SaleError(parsed.error.issues[0].message);
  const s = parsed.data;
  const repeated = () => db.order.findFirst({ where: { storeId, publicToken: s.key }, select: { id: true, number: true } });
  const before = await repeated();
  if (before) return { orderId: before.id, number: before.number };

  const ids = [...new Set(s.items.map((i) => i.variantId))];
  if (ids.length !== s.items.length) throw new SaleError("Hay un producto repetido en la venta");
  const variants = await db.variant.findMany({
    where: { id: { in: ids }, product: { storeId } },
    include: { product: { include: { images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" }, select: { name: true } }, bundleItems: { select: { variantId: true, qty: true, variant: { select: { stock: true } } } } } } },
  });
  if (variants.length !== ids.length) throw new SaleError("Algún producto ya no existe. Sacalo y volvé a agregarlo.");
  const lines = s.items.map((i) => ({ ...i, v: variants.find((v) => v.id === i.variantId)! }));

  const subtotal = lines.reduce((t, l) => t + l.price * l.qty, 0);
  if (s.discount > subtotal) throw new SaleError(`El descuento no puede ser mayor que ${formatARS(subtotal)}`);
  const ships = s.address !== "";
  const shippingCost = ships ? s.shippingCost : 0;
  const total = subtotal - s.discount + shippingCost;
  const now = new Date();
  const status = !s.paid ? "PENDING" : s.delivered ? "DELIVERED" : "PAID";

  try {
    const order = await db.$transaction(async (tx) => {
      const { orderCounter } = await tx.store.update({ where: { id: storeId }, data: { orderCounter: { increment: 1 } }, select: { orderCounter: true } });
      const customer = s.email
        ? await tx.customer.upsert({
            where: { storeId_email: { storeId, email: s.email } },
            update: { ...(s.name ? { name: s.name } : {}), ...(s.phone ? { phone: s.phone } : {}) },
            create: { storeId, name: s.name || s.email, email: s.email, phone: s.phone || null },
          })
        : null;
      const created = await tx.order.create({
        data: {
          storeId, number: orderCounter, publicToken: s.key, customerId: customer?.id ?? null, channel: s.channel, status,
          contactName: s.name || (s.channel === "COUNTER" ? "Venta de mostrador" : "Venta por WhatsApp"), contactEmail: s.email, contactPhone: s.phone || null,
          shippingType: ships ? "ZONE" : "PICKUP", shippingLabel: ships ? "Envío acordado" : "Entrega en el local",
          shippingAddress: ships ? s.address : null, shippingCity: ships ? s.city || null : null,
          subtotal, discount: s.discount, shippingCost, total,
          paymentMethod: s.paymentMethod, paymentRef: s.paymentMethod === "TRANSFER" && !s.paid ? transferRef() : null,
          ...(s.paid ? { paymentStatus: "APPROVED" as const, paidAt: now, amountReceived: total } : {}),
          ...(status === "DELIVERED" ? { deliveredAt: now } : {}),
          notes: s.note || null,
          items: {
            create: lines.map((l) => ({
              productId: l.v.productId, variantId: l.v.id, name: l.v.product.name, variantTitle: l.v.title || null,
              imageUrl: variantImage(l.v.product.images, l.v.product.options, l.v.optionValues), unitPrice: l.price, quantity: l.qty,
            })),
          },
          events: { create: { type: "created", message: s.channel === "COUNTER" ? "Venta cargada en el mostrador" : "Venta por WhatsApp cargada a mano" } },
        },
      });
      for (const l of lines) {
        const bundle = l.v.product.kind === "BUNDLE";
        const parts = bundle
          ? l.v.product.bundleItems.map((b) => ({ variantId: b.variantId, delta: -b.qty * l.qty, reason: "BUNDLE" as const }))
          : [{ variantId: l.v.id, delta: -l.qty, reason: "POS_SALE" as const }];
        for (const part of parts) {
          const r = await applyStockChange(tx, { storeId, ...part, refId: created.id });
          if (r.ok) continue;
          const left = bundle ? bundleStock(l.v.product.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock }))) : r.available;
          throw new SaleError(`De ${l.v.product.name}${l.v.title ? ` (${l.v.title})` : ""} quedan ${left ?? 0}. Si tenés más, corregí el stock del producto y volvé a intentar.`);
        }
      }
      return created;
    });
    if (s.paid) await db.$transaction((tx) => earnForOrder(tx, order.id)).catch((e) => console.error("[puntos] venta a mano", order.id, e));
    return { orderId: order.id, number: order.number };
  } catch (e) {
    // Dos toques al mismo tiempo: el segundo choca con la clave única y devuelve la venta ya hecha.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const o = await repeated();
      if (o) return { orderId: o.id, number: o.number };
    }
    throw e;
  }
}

/** Productos para la pantalla de venta: todos, también los ocultos (se pueden vender en el local). */
export async function saleCatalog(storeId: string) {
  const products = await db.product.findMany({
    where: { storeId },
    orderBy: { name: "asc" },
    select: {
      id: true, name: true, price: true, kind: true, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
      variants: { orderBy: { title: "asc" }, select: { id: true, title: true, price: true, stock: true, sku: true, barcode: true } },
      bundleItems: { select: { qty: true, variant: { select: { stock: true } } } },
    },
  });
  return products.flatMap((p) =>
    p.variants.map((v) => ({
      variantId: v.id, name: p.name, title: v.title, price: v.price ?? p.price, image: p.images[0]?.url ?? null, sku: v.sku, barcode: v.barcode,
      stock: p.kind === "BUNDLE" ? bundleStock(p.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock }))) : v.stock,
    })),
  );
}
export type SaleProduct = Awaited<ReturnType<typeof saleCatalog>>[number];
