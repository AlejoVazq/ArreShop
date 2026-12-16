import "server-only";
import { db } from "../db";
import { sendEmail, storeSender } from "../email";
import { appUrl } from "../utils";
import type { Job } from "./index";

/** Avisa a quienes esperaban stock de una variante que ya volvió. Marca primero (atómico) y después manda: un solo email. */
export const stockAlertsJob: Job = {
  name: "stock-alerts",
  async run() {
    const due = await db.stockAlert.findMany({
      where: { notifiedAt: null, variant: { OR: [{ stock: null }, { stock: { gt: 0 } }], product: { published: true } }, store: { status: "ACTIVE" } },
      include: { variant: { select: { title: true, product: { select: { name: true, slug: true } } } }, store: { select: { name: true, slug: true, primaryColor: true, email: true } } },
      take: 500,
    });
    let processed = 0;
    for (const a of due) {
      const r = await db.stockAlert.updateMany({ where: { id: a.id, notifiedAt: null }, data: { notifiedAt: new Date() } });
      if (r.count !== 1) continue;
      const name = a.variant.product.name + (a.variant.title ? ` (${a.variant.title})` : "");
      await sendEmail(
        a.email,
        `${a.store.name}: volvió ${a.variant.product.name}`,
        `¡Hola!\n\nYa hay stock de ${name}. Lo podés comprar acá:\n${appUrl(`/${a.store.slug}/productos/${a.variant.product.slug}`)}\n\nTe avisamos una sola vez; si se agota rápido, podés volver a anotarte.\n\n${a.store.name}`,
        storeSender(a.store),
      );
      processed++;
    }
    return { processed };
  },
};
