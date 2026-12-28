import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "../db";
import { sendEmail, storeSender } from "../email";
import { formatARS } from "../domain/money";
import { appUrl } from "../utils";
import { nextRecoveryStep } from "../domain/cart-recovery";
import type { Job } from "./index";

export const recoveryLink = (slug: string, token: string) => appUrl(`/${slug}/carrito/r/${token}`);

/** Código de cupón legible, sin letras que se confunden (0/O, 1/I). */
export function recoveryCouponCode(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "VUELVE-" + Array.from(randomBytes(6), (b) => abc[b % abc.length]).join("");
}

/** Texto del aviso (email o WhatsApp). */
export function recoveryMessage(o: { storeName: string; name: string | null; link: string; subtotal: number; coupon?: { code: string; percent: number } | null }) {
  const hi = o.name ? `¡Hola ${o.name.split(" ")[0]}!` : "¡Hola!";
  const c = o.coupon ? `\n\nPara que lo termines, tenés un ${o.coupon.percent}% de descuento con el cupón ${o.coupon.code} (vale 7 días, una sola compra).` : "";
  return `${hi}\n\nDejaste productos por ${formatARS(o.subtotal)} en el carrito de ${o.storeName}. Te lo guardamos: ${o.link}${c}\n\n${o.storeName}`;
}

const DAY = 24 * 3600_000;

export const abandonedCartsJob: Job = {
  name: "abandoned-carts",
  async run(now) {
    let processed = 0;
    // Vencer carritos viejos de cualquier tienda (no manda nada).
    const expired = await db.cart.updateMany({ where: { status: "ACTIVE", lastActivityAt: { lt: new Date(now.getTime() - 30 * DAY) } }, data: { status: "EXPIRED" } });
    processed += expired.count;

    const carts = await db.cart.findMany({
      where: { status: "ACTIVE", email: { not: null }, remindersSent: { lt: 2 }, lastActivityAt: { lt: new Date(now.getTime() - 3600_000) }, store: { cartRecoveryEnabled: true, status: "ACTIVE" } },
      include: { store: { select: { id: true, name: true, slug: true, cartRecoveryCouponPercent: true, primaryColor: true, email: true } } },
      take: 200,
    });
    for (const c of carts) {
      const step = nextRecoveryStep(c, { couponPercent: c.store.cartRecoveryCouponPercent }, now);
      if (!step || step.kind === "expire") continue;
      // Marca atómica: si otra ejecución ya lo tomó, count = 0 y no se manda nada.
      const r = await db.cart.updateMany({ where: { id: c.id, status: "ACTIVE", remindersSent: c.remindersSent }, data: { remindersSent: c.remindersSent + 1 } });
      if (r.count !== 1) continue;
      let coupon: { code: string; percent: number } | null = null;
      if (step.kind === "second" && step.withCoupon) {
        const code = recoveryCouponCode();
        await db.coupon.create({ data: { storeId: c.store.id, code, type: "PERCENT", value: c.store.cartRecoveryCouponPercent, maxUses: 1, expiresAt: new Date(now.getTime() + 7 * DAY) } });
        await db.cart.update({ where: { id: c.id }, data: { recoveryCoupon: code } });
        coupon = { code, percent: c.store.cartRecoveryCouponPercent };
      }
      await sendEmail(
        c.email!,
        step.kind === "first" ? `${c.store.name}: te guardamos el carrito` : `${c.store.name}: tu carrito sigue esperándote`,
        recoveryMessage({ storeName: c.store.name, name: c.name, link: recoveryLink(c.store.slug, c.token), subtotal: c.subtotal, coupon }),
        storeSender(c.store),
      );
      processed++;
    }
    return { processed };
  },
};
