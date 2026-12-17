import "server-only";
import type { PaymentMethod, ShippingType } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { bestTotals } from "./domain/cart";
import { variantImage } from "./domain/colors";
import { applyPromotions } from "./domain/promotions";
import { activePromotions, promoLines } from "./promotions";
import { bundleStock } from "./domain/bundles";
import { isAdultProduct } from "./domain/adult";
import { adultSelect } from "./store-public";
import { validateCoupon } from "./domain/coupons";
import { quoteShipping } from "./domain/shipping";
import { PROVINCES, postalCode } from "./domain/provinces";
import { conNovedades } from "./novedades";
import { transferRef } from "./domain/payments";
import { formatARS } from "./domain/money";
import { cvuAvailableFor, getCvuProvider } from "./payments/cvu";
import { createMpPreference } from "./payments/mercadopago";
import { addEvent } from "./orders";
import { sendEmail, storeSender } from "./email";
import { appUrl } from "./utils";
import { token } from "./token";
import { applyStockChange } from "./stock";
import { readMaybeEncrypted } from "./crypto";
import { loyaltyConfig, maxRedeemablePoints, redeemValueCents } from "./domain/loyalty";
import { LoyaltyError, redeemInTx, verifyRedeemToken } from "./loyalty";

export const checkoutSchema = z.object({
  items: z.array(z.object({ variantId: z.string(), qty: z.number().int().min(1).max(99) })).min(1, "Tu carrito está vacío"),
  name: z.string().trim().min(2, "Poné tu nombre y apellido"),
  email: z.string().trim().toLowerCase().email("Revisá tu email"),
  phone: z.string().trim().min(6, "Poné un teléfono para coordinar la entrega"),
  shippingOptionId: z.string().min(1, "Elegí cómo recibir tu pedido"),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  /** Solo para envíos por correo. */
  province: z.string().trim().max(2).optional(),
  postalCode: z.string().trim().max(10).optional(),
  shippingNotes: z.string().trim().optional(),
  paymentMethod: z.enum(["TRANSFER", "CVU", "CASH", "MERCADOPAGO"], { message: "Elegí cómo pagar" }),
  coupon: z.string().trim().toUpperCase().optional(),
  note: z.string().trim().max(500).optional(),
  /** El comprador confirmó que es mayor de 18 (obligatorio si hay productos +18). */
  adultConfirmed: z.boolean().optional(),
  /** Token del carrito guardado (para marcarlo convertido). */
  cartToken: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/).optional(),
  /** Token de canje (de verifyLoyaltyCode) y puntos a usar. */
  loyaltyToken: z.string().max(600).optional(),
  pointsToUse: z.number().int().min(0).max(100_000_000).optional(),
  /** Código del link de referido (?ref=). */
  referralCode: z.string().trim().toUpperCase().max(20).optional(),
  /** Descuento de promos que vio el comprador: si ya no es ese, se le avisa antes de confirmar. */
  promoDiscount: z.number().int().min(0).optional(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** El correo necesita provincia y código postal; el reparto propio y el retiro, no. */
export const asksPostal = (slug: string, type: string) => type === "CARRIER" && conNovedades(slug);

export class CheckoutError extends Error {}

/** Precios, stock, cupón y envío se recalculan acá, desde la base. Nada del navegador se toma como cierto. */
export async function priceCart(storeId: string, items: { variantId: string; qty: number }[]) {
  const variants = await db.variant.findMany({
    where: { id: { in: items.map((i) => i.variantId) }, product: { storeId, published: true } },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" }, select: { name: true } }, category: adultSelect.category,
          bundleItems: { select: { variantId: true, qty: true, variant: { select: { stock: true, product: { select: { ageRestricted: true, category: adultSelect.category } } } } } },
        },
      },
    },
  });
  // Combos: el stock disponible sale de los componentes.
  for (const v of variants)
    if (v.product.kind === "BUNDLE") v.stock = bundleStock(v.product.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock })));
  const lines = items.flatMap((i) => {
    const v = variants.find((x) => x.id === i.variantId);
    if (!v) return [];
    return [{ variant: v, qty: i.qty, unitPrice: v.price ?? v.product.price, image: variantImage(v.product.images, v.product.options, v.optionValues) }];
  });
  return lines;
}

export async function placeOrder(storeSlug: string, input: CheckoutInput) {
  const store = await db.store.findUnique({ where: { slug: storeSlug }, include: { shippingZones: true } });
  if (!store || store.status !== "ACTIVE") throw new CheckoutError("Esta tienda no está disponible");

  const lines = await priceCart(store.id, input.items);
  if (lines.length !== input.items.length) throw new CheckoutError("Algún producto de tu carrito ya no está disponible. Revisalo y probá de nuevo.");
  for (const l of lines)
    if (l.variant.stock !== null && l.variant.stock < l.qty)
      throw new CheckoutError(`No hay stock suficiente de ${l.variant.product.name}${l.variant.title ? ` (${l.variant.title})` : ""}. Quedan ${l.variant.stock}.`);

  if (input.adultConfirmed !== true && lines.some((l) => isAdultProduct(l.variant.product, store.adultOnly)))
    throw new CheckoutError("Tenés que confirmar que sos mayor de 18 para comprar estos productos");

  const promo = applyPromotions(promoLines(lines), await activePromotions(store.id));
  if (input.promoDiscount !== undefined && input.promoDiscount !== promo.discount)
    throw new CheckoutError("Cambió una promoción mientras comprabas. Revisá el total y confirmá de nuevo.");
  const subtotalPre = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);

  // Cupón
  let coupon = null;
  if (input.coupon) {
    coupon = await db.coupon.findUnique({ where: { storeId_code: { storeId: store.id, code: input.coupon } } });
    if (!coupon) throw new CheckoutError("El cupón no existe");
    const v = validateCoupon(coupon, subtotalPre);
    if (!v.ok) throw new CheckoutError(v.reason);
  }

  // Envío
  // El envío gratis se mide después de la promo: cada camino (con y sin promo) tiene su costo.
  const options = quoteShipping(store, store.shippingZones, subtotalPre);
  const promoOptions = quoteShipping(store, store.shippingZones, subtotalPre - promo.discount);
  const ship = options.find((o) => o.id === input.shippingOptionId);
  if (!ship) throw new CheckoutError("Elegí una forma de entrega válida");
  if (ship.needsAddress && !input.address) throw new CheckoutError("Poné la dirección de entrega");
  const mail = asksPostal(store.slug, ship.type);
  const postal = mail ? postalCode(input.postalCode) : null;
  const province = mail && input.province && input.province in PROVINCES ? input.province : null;
  if (mail && !input.city) throw new CheckoutError("Poné la localidad");
  if (mail && !province) throw new CheckoutError("Elegí la provincia");
  if (mail && !postal) throw new CheckoutError("Revisá el código postal: son 4 números");

  // Medio de pago habilitado
  const method = input.paymentMethod as PaymentMethod;
  const enabled = { TRANSFER: store.transferEnabled && !!(store.transferAlias || store.transferCbu), CVU: store.cvuEnabled && cvuAvailableFor(store), CASH: store.cashEnabled, CARD: false, MERCADOPAGO: store.mpEnabled && !!store.mpAccessToken };
  if (!enabled[method]) throw new CheckoutError("Ese medio de pago no está disponible");
  // Se descifra antes de crear el pedido: si la credencial no se puede leer, no queda un pedido a medias.
  let mpToken: string | null = null;
  if (method === "MERCADOPAGO") {
    try { mpToken = readMaybeEncrypted(store.mpAccessToken); } catch (e) { console.error("[mp] token ilegible", store.id, e); }
    if (!mpToken) throw new CheckoutError("Mercado Pago no está disponible en este momento. Elegí otro medio de pago.");
  }

  // Referido: descuento en la primera compra de un cliente nuevo (no se suma a un cupón, y nunca a uno mismo).
  const loyalty = loyaltyConfig(store.loyalty);
  let referralCode: string | null = null;
  if (loyalty.enabled && input.referralCode && !coupon && loyalty.referredDiscountPercent > 0) {
    const referrer = await db.loyaltyAccount.findFirst({ where: { referralCode: input.referralCode, storeId: store.id }, include: { customer: { select: { email: true } } } });
    const prior = await db.order.count({ where: { storeId: store.id, contactEmail: input.email, status: { not: "CANCELED" } } });
    if (referrer && referrer.customer.email !== input.email && prior === 0) referralCode = referrer.referralCode;
  }

  const isTransfer = method === "TRANSFER" || method === "CVU";
  const { uses, totals } = bestTotals({
    items: lines.map((l) => ({ unitPrice: l.unitPrice, qty: l.qty })),
    shipping: { plain: ship.price, withPromo: promoOptions.find((o) => o.id === ship.id)?.price ?? ship.price },
    promoDiscount: promo.discount,
    coupon: coupon ?? (referralCode ? { type: "PERCENT", value: loyalty.referredDiscountPercent } : null),
    extraPercentOff: isTransfer ? store.transferDiscount : 0,
  });
  // Ganó la promo: el cupón y el referido no se usan (ni se gastan).
  if (uses === "promo") { coupon = null; referralCode = null; }
  const promoUsed = uses === "promo" ? promo.discount : 0;

  // Puntos: el token prueba que el comprador confirmó su email con el código.
  let points = 0;
  let pointsAccountId: string | null = null;
  if (input.pointsToUse && input.pointsToUse > 0) {
    const email = loyalty.enabled ? verifyRedeemToken(input.loyaltyToken, store.id) : null;
    if (!email || email !== input.email) throw new CheckoutError("Para usar tus puntos, confirmá tu email con el código otra vez");
    const acc = await db.loyaltyAccount.findFirst({ where: { storeId: store.id, customer: { email } } });
    const cap = Math.min(maxRedeemablePoints(acc?.balance ?? 0, totals.subtotal - promoUsed, loyalty), Math.floor((totals.subtotal - totals.discount) / loyalty.pointValueCents));
    if (!acc || input.pointsToUse > cap) throw new CheckoutError(cap > 0 ? `Podés usar hasta ${cap} puntos en esta compra` : "No te alcanzan los puntos para esta compra");
    points = input.pointsToUse;
    pointsAccountId = acc.id;
    const off = redeemValueCents(points, loyalty);
    totals.discount += off;
    totals.total -= off;
  }
  const publicToken = token(18);
  const total = totals.total;

  const order = await db.$transaction(async (tx) => {
    if (coupon) {
      const r = await tx.coupon.updateMany({ where: { id: coupon.id, OR: [{ maxUses: null }, { uses: { lt: coupon.maxUses ?? 0 } }] }, data: { uses: { increment: 1 } } });
      if (r.count === 0) throw new CheckoutError("El cupón ya alcanzó su límite de usos");
    }
    const { orderCounter } = await tx.store.update({ where: { id: store.id }, data: { orderCounter: { increment: 1 } }, select: { orderCounter: true } });
    const customer = await tx.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: input.email } },
      update: { name: input.name, phone: input.phone },
      create: { storeId: store.id, name: input.name, email: input.email, phone: input.phone },
    });
    const created = await tx.order.create({
      data: {
        storeId: store.id, number: orderCounter, publicToken, customerId: customer.id,
        contactName: input.name, contactEmail: input.email, contactPhone: input.phone,
        shippingType: ship.type as ShippingType, shippingLabel: ship.label,
        shippingAddress: ship.needsAddress ? input.address : ship.type === "PICKUP" ? store.pickupAddress : null,
        shippingCity: ship.needsAddress ? input.city : null, shippingProvince: province, shippingPostalCode: postal, shippingNotes: input.shippingNotes || null,
        subtotal: totals.subtotal, discount: totals.discount, shippingCost: totals.shipping, total,
        pointsRedeemed: points, pointsDiscount: points ? redeemValueCents(points, loyalty) : 0, referralCode,
        couponCode: coupon?.code, promoDiscount: promoUsed, promoName: promoUsed ? promo.applied.map((a) => a.name).join(" + ") : null, paymentMethod: method, paymentRef: method === "TRANSFER" ? transferRef() : null,
        customerNote: input.note || null,
        items: {
          create: lines.map((l) => ({
            productId: l.variant.productId, variantId: l.variant.id, name: l.variant.product.name, variantTitle: l.variant.title || null,
            imageUrl: l.image, unitPrice: l.unitPrice, quantity: l.qty,
          })),
        },
        events: { create: { type: "created", message: "Pedido recibido" } },
      },
    });
    // El stock se descuenta en la misma transacción: si alguno se agotó, no queda ni el pedido ni los otros descuentos.
    for (const l of lines) {
      const parts = l.variant.product.kind === "BUNDLE"
        ? l.variant.product.bundleItems.map((b) => ({ variantId: b.variantId, delta: -b.qty * l.qty, reason: "BUNDLE" as const }))
        : [{ variantId: l.variant.id, delta: -l.qty, reason: "ONLINE_ORDER" as const }];
      for (const part of parts) {
        const r = await applyStockChange(tx, { storeId: store.id, ...part, refId: created.id });
        if (!r.ok) throw new CheckoutError(`No hay stock suficiente de ${l.variant.product.name}. Revisá tu carrito.`);
      }
    }
    if (pointsAccountId)
      await redeemInTx(tx, pointsAccountId, points, created.id).catch((e) => {
        throw e instanceof LoyaltyError ? new CheckoutError("No te alcanzan los puntos: puede que los hayas usado en otra compra") : e;
      });
    if (input.cartToken)
      await tx.cart.updateMany({ where: { token: input.cartToken, storeId: store.id, status: { in: ["ACTIVE", "RECOVERED"] } }, data: { status: "CONVERTED", orderId: created.id, lastActivityAt: new Date() } });
    return created;
  });

  let redirectUrl = `/${store.slug}/pedido/${order.publicToken}`;

  // A partir de acá el pedido ya existe: un error no puede hacer que el cliente reintente y duplique el pedido.
  if (method === "CVU") {
    try {
      const charge = await getCvuProvider().createCharge({ orderId: order.id, amount: order.total, holder: store.name, description: `Pedido #${order.number}` });
      await db.order.update({ where: { id: order.id }, data: { cvu: charge.cvu, cvuAlias: charge.alias, cvuExpiresAt: charge.expiresAt, cvuExternalId: charge.externalId } });
    } catch (e) {
      console.error("[cvu] createCharge", e);
      await addEvent(order.id, "payment", "No se pudo generar el CVU; el cliente puede reintentar desde su pedido").catch(() => {});
    }
  }
  if (method === "MERCADOPAGO" && mpToken) {
    const pref = await createMpPreference({
      accessToken: mpToken, orderId: order.id, storeId: store.id, storeSlug: store.slug, publicToken: order.publicToken,
      title: `${store.name} · Pedido #${order.number}`, total: order.total, payerEmail: order.contactEmail,
    });
    if (pref) {
      await db.order.update({ where: { id: order.id }, data: { mpPreferenceId: pref.id } });
      redirectUrl = pref.initPoint;
    } else await addEvent(order.id, "payment", "No se pudo generar el link de Mercado Pago");
  }

  const link = appUrl(`/${store.slug}/pedido/${order.publicToken}`);
  const itemsText = lines.map((l) => `• ${l.qty} × ${l.variant.product.name}${l.variant.title ? ` (${l.variant.title})` : ""}`).join("\n");
  await sendEmail(order.contactEmail, `${store.name}: recibimos tu pedido #${order.number}`,
    `¡Gracias ${order.contactName}!\n\nRecibimos tu pedido #${order.number} por ${formatARS(order.total)}.\n\n${itemsText}\n\nVer el pedido y cómo pagar: ${link}\n\n${store.name}`, storeSender(store));
  const owner = await db.user.findUnique({ where: { id: store.ownerId } }).catch(() => null);
  if (owner) await sendEmail(store.email || owner.email, `Nuevo pedido #${order.number} · ${formatARS(order.total)}`,
    `Entró un pedido de ${order.contactName}.\n\n${itemsText}\n\nTotal: ${formatARS(order.total)}\nEntrega: ${ship.label}\n\nGestionalo: ${appUrl(`/admin/pedidos/${order.id}`)}`);

  return { redirectUrl, ref: `${store.slug}-${order.number}`, external: method === "MERCADOPAGO" && redirectUrl.startsWith("http") };
}
