import "server-only";
import { db } from "../db";
import { sendEmail, storeSender } from "../email";
import { token } from "../token";
import { appUrl } from "../utils";
import type { Job } from "./index";

const DAY = 86400_000;

/** A los 3 días de entregado, un email por pedido con el link para opinar. Marca primero (atómico) y después manda. */
export const reviewRequestsJob: Job = {
  name: "review-requests",
  async run(now) {
    const due = await db.order.findMany({
      where: {
        status: "DELIVERED", reviewRequestedAt: null, contactEmail: { not: "" },
        deliveredAt: { lte: new Date(now.getTime() - 3 * DAY), gte: new Date(now.getTime() - 30 * DAY) },
        store: { reviewsEnabled: true, status: "ACTIVE" },
      },
      include: { store: { select: { name: true, slug: true, primaryColor: true, email: true } } },
      take: 200,
    });
    let processed = 0;
    for (const o of due) {
      const t = token(18);
      const r = await db.order.updateMany({ where: { id: o.id, reviewRequestedAt: null }, data: { reviewRequestedAt: now, reviewToken: t } });
      if (r.count !== 1) continue;
      await sendEmail(
        o.contactEmail,
        `${o.store.name}: ¿qué te pareció tu compra?`,
        `¡Hola ${o.contactName.split(" ")[0]}!\n\n¿Cómo te fue con tu pedido #${o.number}? Contanos qué te pareció, nos ayuda mucho y a otros compradores también. Es un minuto:\n\n${appUrl(`/${o.store.slug}/opinar/${t}`)}\n\n${o.store.name}`,
        storeSender(o.store),
      );
      processed++;
    }
    return { processed };
  },
};
