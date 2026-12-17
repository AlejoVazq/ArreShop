import { describe, it, expect, vi, beforeEach } from "vitest";
import { db } from "@/lib/db";

const sent: { to: string; subject: string; text: string }[] = [];
vi.mock("@/lib/email", () => ({
  storeSender: (s: { name: string }) => ({ name: s.name }),
  sendEmail: vi.fn(async (to: string, subject: string, text: string) => {
    await new Promise((r) => setTimeout(r, 20));
    sent.push({ to, subject, text });
  }),
}));

const { abandonedCartsJob } = await import("@/lib/jobs/abandoned-carts");
const { makeProduct, makeStore } = await import("./factory");

const H = 3600_000;
let n = 0;
const tok = () => `ab${Date.now().toString(36)}${n++}xxxxxxxxxxxx`;

async function cartFor(over: { enabled?: boolean; couponPercent?: number; idleH?: number; remindersSent?: number; email?: string | null } = {}) {
  const s = await makeStore({ cartRecoveryEnabled: over.enabled ?? true, cartRecoveryCouponPercent: over.couponPercent ?? 0 });
  const p = await makeProduct(s.id);
  const c = await db.cart.create({
    data: {
      storeId: s.id, token: tok(), items: [{ variantId: p.variants[0].id, qty: 1 }], subtotal: 100000,
      email: over.email === undefined ? "ana@test.local" : over.email, name: "Ana",
      lastActivityAt: new Date(Date.now() - (over.idleH ?? 2) * H), remindersSent: over.remindersSent ?? 0,
    },
  });
  return { s, c };
}

describe("job de carritos abandonados", () => {
  beforeEach(() => { sent.length = 0; });

  it("dos ejecuciones en paralelo mandan un solo email", async () => {
    const { c } = await cartFor();
    await Promise.all([abandonedCartsJob.run(new Date()), abandonedCartsJob.run(new Date())]);
    const mine = sent.filter((m) => m.text.includes(c.token));
    expect(mine).toHaveLength(1);
    expect((await db.cart.findUniqueOrThrow({ where: { id: c.id } })).remindersSent).toBe(1);
  });

  it("con la función apagada no manda nada", async () => {
    const { c } = await cartFor({ enabled: false });
    await abandonedCartsJob.run(new Date());
    expect(sent.filter((m) => m.text.includes(c.token))).toHaveLength(0);
  });

  it("el segundo aviso crea un cupón de un solo uso que vence en 7 días", async () => {
    const { s, c } = await cartFor({ couponPercent: 10, idleH: 25, remindersSent: 1 });
    await abandonedCartsJob.run(new Date());
    const cart = await db.cart.findUniqueOrThrow({ where: { id: c.id } });
    expect(cart.remindersSent).toBe(2);
    const coupon = await db.coupon.findUniqueOrThrow({ where: { storeId_code: { storeId: s.id, code: cart.recoveryCoupon! } } });
    expect(coupon).toMatchObject({ type: "PERCENT", value: 10, maxUses: 1 });
    expect(coupon.expiresAt!.getTime() - Date.now()).toBeGreaterThan(6.9 * 24 * H);
    expect(sent.find((m) => m.text.includes(c.token))?.text).toContain(cart.recoveryCoupon!);
  });

  it("a los 30 días el carrito vence", async () => {
    const { c } = await cartFor({ idleH: 31 * 24, remindersSent: 2 });
    await abandonedCartsJob.run(new Date());
    expect((await db.cart.findUniqueOrThrow({ where: { id: c.id } })).status).toBe("EXPIRED");
  });
});
