import { describe, it, expect, vi, beforeEach } from "vitest";
import { db } from "@/lib/db";

const sent: { to: string; text: string }[] = [];
vi.mock("@/lib/email", () => ({ storeSender: (s: { name: string }) => ({ name: s.name }), sendEmail: vi.fn(async (to: string, _s: string, text: string) => { sent.push({ to, text }); }) }));

const { requestLoyaltyCode, verifyLoyaltyCode, redeemInTx, expirePoints, accountFor, adjustPoints } = await import("@/lib/loyalty");
const { placeOrder } = await import("@/lib/checkout");
const { markOrderPaid, setOrderStatus } = await import("@/lib/orders");
const { baseCheckout, makeProduct, makeStore } = await import("./factory");

const ON = { enabled: true, earnPer100: 1, pointValueCents: 100, minRedeem: 100, maxRedeemPercent: 30, expiryMonths: 12, referralBonus: 200, referredDiscountPercent: 10 };

async function shop(price = 1000000) {
  const s = await makeStore({ loyalty: ON });
  const p = await makeProduct(s.id, { price });
  return { s, p };
}
async function buy(slug: string, variantId: string, extra: Record<string, unknown> = {}, email = baseCheckout.email) {
  await placeOrder(slug, { ...baseCheckout, email, items: [{ variantId, qty: 1 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup", ...extra });
  return db.order.findFirstOrThrow({ where: { store: { slug }, contactEmail: email }, orderBy: { createdAt: "desc" } });
}
async function codeFor(slug: string, email: string) {
  sent.length = 0;
  await requestLoyaltyCode(slug, email);
  return sent.find((m) => m.to === email)!.text.match(/\b(\d{6})\b/)![1];
}
const balanceOf = async (customerEmail: string) =>
  (await db.loyaltyAccount.findFirst({ where: { customer: { email: customerEmail } } }))?.balance ?? 0;

describe("programa de puntos", () => {
  beforeEach(() => { sent.length = 0; });

  it("pagar suma puntos (1 cada $100, sin contar el envío) una sola vez", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    await markOrderPaid(o.id, "test");
    expect(await balanceOf(baseCheckout.email)).toBe(100);
  });

  it("con el programa apagado no suma", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { price: 1000000 });
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    expect(await balanceOf(baseCheckout.email)).toBe(0);
  });

  it("canjear con código: descuenta del pedido y del saldo; cancelar devuelve lo canjeado y saca lo ganado", async () => {
    const { s, p } = await shop();
    const first = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(first.id, "test"); // +100
    const acc = await db.loyaltyAccount.findFirstOrThrow({ where: { storeId: s.id } });
    await db.loyaltyAccount.update({ where: { id: acc.id }, data: { balance: 500 } });
    const v = await verifyLoyaltyCode(s.slug, baseCheckout.email, await codeFor(s.slug, baseCheckout.email));
    expect(v.balance).toBe(500);
    const o = await buy(s.slug, p.variants[0].id, { loyaltyToken: v.token, pointsToUse: 500 });
    expect(o.pointsRedeemed).toBe(500);
    expect(o.pointsDiscount).toBe(50000);
    expect(await balanceOf(baseCheckout.email)).toBe(0);
    await markOrderPaid(o.id, "test"); // gana sobre lo pagado
    const earned = (await db.loyaltyEntry.findFirstOrThrow({ where: { orderId: o.id, type: "EARN" } })).delta;
    await setOrderStatus(s.id, o.id, "CANCELED");
    expect(await balanceOf(baseCheckout.email)).toBe(500);
    const rev = await db.loyaltyEntry.findMany({ where: { orderId: o.id, type: "REVERSAL" } });
    expect(rev.map((e) => e.delta).sort((a, b) => a - b)).toEqual([-earned, 500]);
  });

  it("pedir más puntos que el tope o usar el token de otro email → rechaza", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    const acc = await db.loyaltyAccount.findFirstOrThrow({ where: { storeId: s.id } });
    await db.loyaltyAccount.update({ where: { id: acc.id }, data: { balance: 9000 } });
    const v = await verifyLoyaltyCode(s.slug, baseCheckout.email, await codeFor(s.slug, baseCheckout.email));
    await expect(buy(s.slug, p.variants[0].id, { loyaltyToken: v.token, pointsToUse: 3001 })).rejects.toThrow(/puntos/);
    await expect(buy(s.slug, p.variants[0].id, { loyaltyToken: v.token, pointsToUse: 200 }, "otra@test.local")).rejects.toThrow(/puntos/);
  });

  it("canje concurrente: solo uno se lleva los puntos", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    const acc = await db.loyaltyAccount.findFirstOrThrow({ where: { storeId: s.id } });
    await db.loyaltyAccount.update({ where: { id: acc.id }, data: { balance: 300 } });
    const r = await Promise.allSettled([1, 2].map(() => db.$transaction((tx) => redeemInTx(tx, acc.id, 300, o.id))));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await balanceOf(baseCheckout.email)).toBe(0);
  });

  it("código vencido, usado o equivocado → rechaza; 5 intentos fallidos lo invalidan", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    const code = await codeFor(s.slug, baseCheckout.email);
    await verifyLoyaltyCode(s.slug, baseCheckout.email, code);
    await expect(verifyLoyaltyCode(s.slug, baseCheckout.email, code)).rejects.toThrow();
    const c2 = await codeFor(s.slug, baseCheckout.email);
    await db.loyaltyCode.updateMany({ where: { storeId: s.id, usedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(verifyLoyaltyCode(s.slug, baseCheckout.email, c2)).rejects.toThrow();
    const c3 = await codeFor(s.slug, baseCheckout.email);
    const wrong = c3 === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) await expect(verifyLoyaltyCode(s.slug, baseCheckout.email, wrong)).rejects.toThrow();
    await expect(verifyLoyaltyCode(s.slug, baseCheckout.email, c3)).rejects.toThrow();
  });

  it("referido: descuento y bonus solo en el primer pedido pagado, nunca a sí mismo", async () => {
    const { s, p } = await shop();
    const o1 = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o1.id, "test");
    const referrer = await db.loyaltyAccount.findFirstOrThrow({ where: { storeId: s.id } });
    const before = referrer.balance;

    // a sí mismo: sin descuento ni bonus
    const self = await buy(s.slug, p.variants[0].id, { referralCode: referrer.referralCode });
    expect(self.referralCode).toBeNull();

    // nuevo cliente: 10% de descuento y bonus al pagar
    const n1 = await buy(s.slug, p.variants[0].id, { referralCode: referrer.referralCode }, "nuevo@test.local");
    expect(n1.referralCode).toBe(referrer.referralCode);
    expect(n1.discount).toBeGreaterThanOrEqual(100000);
    await markOrderPaid(n1.id, "test");
    expect((await db.loyaltyAccount.findUniqueOrThrow({ where: { id: referrer.id } })).balance).toBe(before + 200);

    // segundo pedido del mismo cliente: ya no
    const n2 = await buy(s.slug, p.variants[0].id, { referralCode: referrer.referralCode }, "nuevo@test.local");
    expect(n2.referralCode).toBeNull();
    await markOrderPaid(n2.id, "test");
    expect((await db.loyaltyAccount.findUniqueOrThrow({ where: { id: referrer.id } })).balance).toBe(before + 200);
  });

  it("vencimiento: vence lo ganado hace más de 12 meses que no se usó, y el saldo nunca queda negativo", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test"); // +100
    const acc = await db.loyaltyAccount.findFirstOrThrow({ where: { storeId: s.id } });
    await db.$transaction((tx) => redeemInTx(tx, acc.id, 30, null)); // usa 30 de los 100
    await db.loyaltyEntry.updateMany({ where: { accountId: acc.id, type: "EARN" }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expirePoints(new Date());
    await expirePoints(new Date());
    expect(await balanceOf(baseCheckout.email)).toBe(0);
    expect(await db.loyaltyEntry.count({ where: { accountId: acc.id, type: "EXPIRE" } })).toBe(1);
    expect((await db.loyaltyEntry.findFirstOrThrow({ where: { accountId: acc.id, type: "EXPIRE" } })).delta).toBe(-70);
  });

  it("accountFor crea la cuenta con un código de referido único", async () => {
    const { s } = await shop();
    const c = await db.customer.create({ data: { storeId: s.id, name: "Bea", email: "bea@test.local" } });
    const a = await db.$transaction((tx) => accountFor(tx, s.id, c.id));
    const b = await db.$transaction((tx) => accountFor(tx, s.id, c.id));
    expect(a.id).toBe(b.id);
    expect(a.referralCode).toMatch(/^[A-Z0-9]{6,}$/);
  });

  it("ajuste manual: suma o resta con nota, nunca deja el saldo negativo y no toca cuentas de otra tienda", async () => {
    const { s } = await shop();
    const other = await makeStore({ loyalty: ON });
    const c = await db.customer.create({ data: { storeId: s.id, name: "Bea", email: "bea@test.local" } });
    const a = await db.$transaction((tx) => accountFor(tx, s.id, c.id));
    await adjustPoints(s.id, a.id, 50, "Regalo");
    await expect(adjustPoints(s.id, a.id, -80, "Error")).rejects.toThrow(/saldo/);
    await expect(adjustPoints(other.id, a.id, 10, "x")).rejects.toThrow();
    await adjustPoints(s.id, a.id, -50, "Corrección");
    expect((await db.loyaltyAccount.findUniqueOrThrow({ where: { id: a.id } })).balance).toBe(0);
    expect(await db.loyaltyEntry.count({ where: { accountId: a.id, type: "ADJUST" } })).toBe(2);
  });

  it("intentos en paralelo: solo 5 comparaciones por código aunque lleguen juntas", async () => {
    const { s, p } = await shop();
    const o = await buy(s.slug, p.variants[0].id);
    await markOrderPaid(o.id, "test");
    const code = await codeFor(s.slug, baseCheckout.email);
    const wrong = code === "000000" ? "111111" : "000000";
    const r = await Promise.allSettled(Array.from({ length: 10 }, () => verifyLoyaltyCode(s.slug, baseCheckout.email, wrong)));
    const msgs = r.map((x) => (x.status === "rejected" ? (x.reason as Error).message : "ok"));
    expect(msgs.filter((m) => m === "El código no es correcto")).toHaveLength(5);
  });
});
