import "server-only";
import { appUrl } from "../utils";

/** Crea una preferencia de Checkout Pro con las credenciales del comercio. Devuelve el link de pago. */
export async function createMpPreference(opts: {
  accessToken: string; orderId: string; storeId: string; storeSlug: string; publicToken: string; title: string; total: number; payerEmail: string;
}): Promise<{ id: string; initPoint: string } | null> {
  const back = appUrl(`/${opts.storeSlug}/pedido/${opts.publicToken}`);
  const isHttps = back.startsWith("https://");
  try {
    const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ title: opts.title, quantity: 1, unit_price: opts.total / 100, currency_id: "ARS" }],
        payer: { email: opts.payerEmail },
        external_reference: opts.orderId,
        back_urls: { success: back, pending: back, failure: back },
        ...(isHttps ? { auto_return: "approved", notification_url: appUrl(`/api/webhooks/mercadopago?store=${opts.storeId}`) } : {}),
      }),
    });
    if (!res.ok) {
      console.error("[mp] preferencia", res.status, await res.text());
      return null;
    }
    const j = await res.json();
    return { id: j.id, initPoint: j.init_point };
  } catch (e) {
    console.error("[mp] error", e);
    return null;
  }
}

export async function getMpPayment(accessToken: string, paymentId: string) {
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!res.ok) return null;
  return (await res.json()) as { status: string; external_reference: string; transaction_amount: number };
}
