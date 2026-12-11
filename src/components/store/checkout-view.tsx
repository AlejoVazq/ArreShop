"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { useCart } from "./cart";
import { formatARS } from "@/lib/domain/money";
import { computeTotals } from "@/lib/domain/cart";
import { ProductThumb } from "@/components/product-thumb";
import { placeOrderAction, quoteCartAction, type Quote } from "@/app/[store]/checkout-actions";
import { cn } from "@/lib/utils";

const input = "h-12 w-full rounded-xl border border-black/15 bg-white px-4 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:ring-4 focus:ring-black/5";

export function CheckoutView({ storeSlug }: { storeSlug: string }) {
  const { lines, ready, clear, replace } = useCart();
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", shippingNotes: "", note: "" });
  const [ship, setShip] = useState("");
  const [pay, setPay] = useState<Quote["payments"][number]["id"] | "">("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const items = useMemo(() => lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), [lines]);
  const key = JSON.stringify(items);

  useEffect(() => {
    const saved = localStorage.getItem("mt_buyer");
    if (saved) try { setForm((f) => ({ ...f, ...JSON.parse(saved) })); } catch {}
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!items.length) { setLoading(false); return; }
    let alive = true;
    quoteCartAction(storeSlug, items, coupon || undefined).then((q) => {
      if (!alive) return;
      setQuote(q);
      setLoading(false);
      if (q) {
        if (q.removed > 0 || q.lines.some((l, i) => l.price !== lines[i]?.price || l.qty !== lines[i]?.qty)) replace(q.lines);
        setShip((s) => (q.shipping.some((o) => o.id === s) ? s : q.shipping[0]?.id ?? ""));
        setPay((p) => (q.payments.some((o) => o.id === p) ? p : q.payments[0]?.id ?? ""));
      }
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key, coupon, storeSlug]);

  if (!ready || loading) return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-black/40" /></div>;
  if (!lines.length && !pending)
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-[24px] font-bold">Tu carrito está vacío</h1>
        <Link href={`/${storeSlug}/productos`} className="mt-4 inline-block font-semibold underline">Ver productos</Link>
      </div>
    );
  if (!quote) return <p className="p-10 text-center">No pudimos cargar la tienda.</p>;

  const shipOpt = quote.shipping.find((o) => o.id === ship);
  const isTransfer = pay === "TRANSFER" || pay === "CVU";
  const totals = computeTotals({
    items: quote.lines.map((l) => ({ unitPrice: l.price, qty: l.qty })),
    shippingCost: shipOpt?.price ?? 0,
    coupon: quote.coupon,
    extraPercentOff: isTransfer ? quote.transferDiscount : 0,
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    localStorage.setItem("mt_buyer", JSON.stringify({ name: form.name, email: form.email, phone: form.phone, address: form.address, city: form.city }));
    start(async () => {
      const r = await placeOrderAction(storeSlug, { items, ...form, shippingOptionId: ship, paymentMethod: pay, coupon: coupon || undefined });
      if ("error" in r) {
        setError(r.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      clear();
      if (r.external) window.location.href = r.url;
      else router.push(r.url);
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-[30px] font-bold tracking-[-0.02em]">Finalizar compra</h1>
      {error ? (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-[#fbe9e7] px-4 py-3 font-medium text-[#b42318]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
        </div>
      ) : null}
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-8">
          <Step n={1} title="Tus datos">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="mb-1 block text-[14px] font-semibold">Nombre y apellido</span><input className={input} value={form.name} onChange={set("name")} autoComplete="name" required /></label>
              <label><span className="mb-1 block text-[14px] font-semibold">Email</span><input className={input} type="email" value={form.email} onChange={set("email")} autoComplete="email" required /></label>
              <label><span className="mb-1 block text-[14px] font-semibold">Teléfono / WhatsApp</span><input className={input} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" required /></label>
            </div>
          </Step>

          <Step n={2} title="Entrega">
            {quote.shipping.length === 0 ? (
              <p className="rounded-xl bg-[#fbf0dd] p-4 text-[#a35c08]">La tienda todavía no configuró formas de entrega. Escribile por WhatsApp para coordinar.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {quote.shipping.map((o) => (
                  <Radio key={o.id} name="ship" checked={ship === o.id} onChange={() => setShip(o.id)} title={o.label} detail={o.detail} right={o.price ? formatARS(o.price) : "Gratis"} />
                ))}
              </div>
            )}
            {shipOpt?.needsAddress ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="sm:col-span-2"><span className="mb-1 block text-[14px] font-semibold">Dirección (calle, número, piso)</span><input className={input} value={form.address} onChange={set("address")} autoComplete="street-address" required /></label>
                <label><span className="mb-1 block text-[14px] font-semibold">Localidad</span><input className={input} value={form.city} onChange={set("city")} autoComplete="address-level2" /></label>
                <label><span className="mb-1 block text-[14px] font-semibold">Indicaciones (opcional)</span><input className={input} value={form.shippingNotes} onChange={set("shippingNotes")} placeholder="Timbre, entre calles…" /></label>
              </div>
            ) : null}
          </Step>

          <Step n={3} title="Pago">
            {quote.payments.length === 0 ? (
              <p className="rounded-xl bg-[#fbf0dd] p-4 text-[#a35c08]">La tienda todavía no configuró medios de pago.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {quote.payments.map((p) => (
                  <Radio key={p.id} name="pay" checked={pay === p.id} onChange={() => setPay(p.id)} title={p.label} detail={p.detail} />
                ))}
              </div>
            )}
            <label className="mt-4 block"><span className="mb-1 block text-[14px] font-semibold">¿Algo que quieras aclarar? (opcional)</span><textarea className={cn(input, "h-auto py-3")} rows={2} value={form.note} onChange={set("note")} /></label>
          </Step>
        </div>

        <aside className="self-start rounded-2xl bg-[#f6f4f0] p-5 md:sticky md:top-24">
          <h2 className="text-[17px] font-bold">Tu pedido</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {quote.lines.map((l) => (
              <li key={l.variantId} className="flex items-center gap-3">
                <div className="relative w-14 shrink-0">
                  <ProductThumb url={l.image} name={l.name} rounded="rounded-lg" />
                  <span className="tabular absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-black/75 px-1 text-[11px] font-bold text-white">{l.qty}</span>
                </div>
                <span className="min-w-0 flex-1 text-[14px]">
                  <span className="line-clamp-1 font-medium">{l.name}</span>
                  {l.variantTitle ? <span className="text-black/55">{l.variantTitle}</span> : null}
                </span>
                <span className="tabular text-[14px] font-semibold">{formatARS(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2 border-t border-black/10 pt-4">
            <input className={cn(input, "h-11 [&:not(:placeholder-shown)]:uppercase")} placeholder="Cupón de descuento" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} aria-label="Cupón" />
            <button type="button" onClick={() => setCoupon(couponInput.trim())} className="h-11 shrink-0 rounded-xl bg-black/80 px-4 text-[14px] font-semibold text-white hover:bg-black">Aplicar</button>
          </div>
          {quote.couponError ? <p className="mt-2 text-[13.5px] font-medium text-[#b42318]">{quote.couponError}</p> : null}
          {quote.coupon ? <p className="mt-2 text-[13.5px] font-medium text-[#1f7a4d]">Cupón {quote.coupon.code} aplicado</p> : null}
          <dl className="tabular mt-4 space-y-2 border-t border-black/10 pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-black/60">Subtotal</dt><dd>{formatARS(totals.subtotal)}</dd></div>
            {totals.discount > 0 ? <div className="flex justify-between text-[#1f7a4d]"><dt>Descuentos</dt><dd>− {formatARS(totals.discount)}</dd></div> : null}
            <div className="flex justify-between"><dt className="text-black/60">Envío</dt><dd>{shipOpt ? (totals.shipping ? formatARS(totals.shipping) : "Gratis") : "—"}</dd></div>
            <div className="flex justify-between border-t border-black/10 pt-3 text-[19px] font-bold"><dt>Total</dt><dd>{formatARS(totals.total)}</dd></div>
          </dl>
          <button
            disabled={pending || !ship || !pay}
            className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-full text-[16px] font-bold transition-[filter] hover:brightness-110 disabled:opacity-50"
            style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}
          >
            {pending ? <><Loader2 className="h-5 w-5 animate-spin" /> Confirmando…</> : <><Lock className="h-4 w-4" /> Confirmar pedido</>}
          </button>
          <p className="mt-3 text-center text-[12.5px] text-black/50">Al confirmar te mostramos cómo pagar.</p>
        </aside>
      </div>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-[19px] font-bold">
        <span className="grid h-7 w-7 place-items-center rounded-full text-[14px]" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Radio({ name, checked, onChange, title, detail, right }: { name: string; checked: boolean; onChange: () => void; title: string; detail?: string | null; right?: string }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3.5 transition-colors", checked ? "border-[var(--brand)] bg-white" : "border-black/10 hover:border-black/25")}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-[var(--brand)]" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {detail ? <span className="text-[13.5px] text-black/55">{detail}</span> : null}
      </span>
      {right ? <span className="tabular font-semibold">{right}</span> : null}
    </label>
  );
}
