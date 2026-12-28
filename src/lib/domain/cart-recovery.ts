export type RecoveryStep = { kind: "first" } | { kind: "second"; withCoupon: boolean } | { kind: "expire" } | null;

const H = 3600_000;

/** Qué hacer con un carrito abandonado: 1er aviso a la hora, 2do a las 24 h (con cupón si la tienda lo configuró), vencer a los 30 días. */
export function nextRecoveryStep(
  c: { status: string; email: string | null; lastActivityAt: Date; remindersSent: number },
  cfg: { couponPercent: number },
  now: Date,
): RecoveryStep {
  if (c.status !== "ACTIVE") return null;
  const idle = now.getTime() - c.lastActivityAt.getTime();
  if (idle >= 30 * 24 * H) return { kind: "expire" };
  if (!c.email) return null;
  if (c.remindersSent === 0 && idle >= H) return { kind: "first" };
  if (c.remindersSent === 1 && idle >= 24 * H) return { kind: "second", withCoupon: cfg.couponPercent > 0 };
  return null;
}
