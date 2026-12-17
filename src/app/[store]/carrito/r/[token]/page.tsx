import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublicStore } from "@/lib/store-public";
import { markCartRecovered, restoreCart } from "@/lib/carts";
import { RestoreCart } from "./restore-cart";

export const metadata = { title: "Tu carrito", robots: { index: false }, referrer: "origin" as const };
export const dynamic = "force-dynamic";

/** Link de recuperación de un carrito abandonado: rearma el carrito en este navegador y lleva a /carrito. */
export default async function RecoverCartPage({ params }: { params: Promise<{ store: string; token: string }> }) {
  const { store, token } = await params;
  const s = await getPublicStore(store);
  if (!s || s.status !== "ACTIVE") notFound();
  const r = await restoreCart(store, token);
  const cart = r.lines.length || r.missing.length ? await db.cart.findUnique({ where: { token }, select: { recoveryCoupon: true } }) : null;
  if (r.lines.length) await markCartRecovered(s.id, token);
  return <RestoreCart storeSlug={s.slug} token={token} lines={r.lines} missing={r.missing} coupon={cart?.recoveryCoupon ?? null} />;
}
