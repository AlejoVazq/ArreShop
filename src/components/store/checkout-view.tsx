"use client";
import { desplazar } from "@/lib/movimiento";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronDown, Loader2, Lock } from "lucide-react";
import { useCart } from "./cart";
import { formatARS } from "@/lib/domain/money";
import { PROVINCES } from "@/lib/domain/provinces";
import { bestTotals } from "@/lib/domain/cart";
import { LoyaltyCode, type LoyaltySession } from "./loyalty-code";
import { refKey } from "./ref-capture";
import { ProductThumb } from "@/components/product-thumb";
import { placeOrderAction, quoteCartAction, saveCartDraftAction, type Quote } from "@/app/[store]/checkout-actions";
import { medir, mideTienda } from "@/lib/medir";
import { cn } from "@/lib/utils";
import { brandBtn, wrap } from "./styles";

const input = "h-12 w-full rounded-[6px] border border-t-line-strong bg-white px-3.5 text-[16px] outline-none transition-colors focus:border-t-ink";
const lbl = "mb-1.5 block text-[14px] font-semibold";

export function CheckoutView({ storeSlug }: { storeSlug: string }) {
  const { lines, ready, clear, replace, cartToken } = useCart();
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [adultOk, setAdultOk] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", province: "", postalCode: "", shippingNotes: "", note: "" });
  const [ship, setShip] = useState("");
  const [pay, setPay] = useState<Quote["payments"][number]["id"] | "">("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [attempt, setAttempt] = useState(0); // sube con cada rechazo del servidor: se vuelve a cotizar
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [loy, setLoy] = useState<(LoyaltySession & { email: string }) | null>(null);
  const [usePts, setUsePts] = useState(false);
  useEffect(() => {
    try { setRef(localStorage.getItem(refKey(storeSlug)) ?? ""); } catch {}
  }, [storeSlug]);

  const items = useMemo(() => lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), [lines]);
  const key = JSON.stringify(items);

  // Cupón del link de recuperación de carrito
  useEffect(() => {
    try {
      const c = sessionStorage.getItem(`mt_coupon_${storeSlug}`);
      if (c) { setCouponInput(c); setCoupon(c); }
    } catch {}
  }, [storeSlug]);

  useEffect(() => {
    const saved = localStorage.getItem("mt_buyer");
    if (saved) try { setForm((f) => ({ ...f, ...JSON.parse(saved) })); } catch {}
  }, []);

  // Guarda el borrador (con debounce) al cambiar el contacto o los productos con el checkout abierto.
  useEffect(() => {
    if (!ready || !cartToken || !items.length) return;
    const t = setTimeout(() => {
      saveCartDraftAction(storeSlug, cartToken, { items, email: form.email || undefined, phone: form.phone || undefined, name: form.name || undefined });
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, cartToken, key, form.email, form.phone, form.name, storeSlug]);

  useEffect(() => {
    if (!ready) return;
    if (!items.length) { setLoading(false); return; }
    let alive = true;
    quoteCartAction(storeSlug, items, coupon || undefined, ref || undefined).then((q) => {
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
  }, [ready, key, coupon, ref, storeSlug, attempt]);

  const medido = useRef(false);
  useEffect(() => {
    if (!quote?.lines.length || medido.current) return;
    medido.current = true;
    medir(storeSlug, { que: "iniciar", total: quote.subtotal, items: quote.lines.map((l) => ({ id: l.variantId, name: l.name, price: l.price, qty: l.qty })) });
  }, [quote, storeSlug]);

  if (!ready || loading) return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-t-ink-2" /></div>;
  if (!lines.length && !pending)
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-[24px] font-bold tracking-[-0.015em]">Tu carrito está vacío</h1>
        <Link href={`/${storeSlug}/productos`} className="mt-4 inline-block font-semibold underline">Ver productos</Link>
      </div>
    );
  if (!quote) return <p className="p-10 text-center">No pudimos cargar la tienda.</p>;

  const shipOpt = quote.shipping.find((o) => o.id === ship);
  const isTransfer = pay === "TRANSFER" || pay === "CVU";
  const { uses, totals } = bestTotals({
    items: quote.lines.map((l) => ({ unitPrice: l.price, qty: l.qty })),
    shipping: { withPromo: shipOpt?.price ?? 0, plain: shipOpt?.pricePlain ?? 0 },
    promoDiscount: quote.promo.discount,
    coupon: quote.coupon ?? (quote.referralOk && quote.loyalty ? { type: "PERCENT", value: quote.loyalty.referredDiscountPercent } : null),
    extraPercentOff: isTransfer ? quote.transferDiscount : 0,
  });
  const usesPromo = uses === "promo";
  const promoOff = usesPromo ? quote.promo.discount : 0;
  // Puntos: el saldo se confirmó con el código para este email; el servidor vuelve a validar todo.
  const lc = quote.loyalty;
  const loyOk = !!(lc && loy && loy.email === form.email.trim().toLowerCase());
  const ptsCap = lc && loyOk
    ? Math.min(loy!.balance, Math.floor(((totals.subtotal - promoOff) * lc.maxRedeemPercent) / 100 / lc.pointValueCents), Math.floor((totals.subtotal - totals.discount) / lc.pointValueCents))
    : 0;
  const pts = lc && usePts && ptsCap >= lc.minRedeem && ptsCap > 0 ? ptsCap : 0;
  if (pts && lc) {
    totals.discount += pts * lc.pointValueCents;
    totals.total -= pts * lc.pointValueCents;
  }
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const needsAdult = quote.lines.some((l) => l.adult);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    localStorage.setItem("mt_buyer", JSON.stringify({ name: form.name, email: form.email, phone: form.phone, address: form.address, city: form.city, province: form.province, postalCode: form.postalCode }));
    start(async () => {
      const r = await placeOrderAction(storeSlug, { items, ...form, shippingOptionId: ship, paymentMethod: pay, coupon: coupon || undefined, adultConfirmed: needsAdult ? adultOk : undefined, cartToken: cartToken || undefined, loyaltyToken: pts ? loy?.token : undefined, pointsToUse: pts || undefined, referralCode: ref || undefined, promoDiscount: quote?.promo.discount });
      if ("error" in r) {
        setError(r.error);
        setAttempt((n) => n + 1);
        window.scrollTo({ top: 0, behavior: desplazar() });
        return;
      }
      const mide = mideTienda(storeSlug);
      medir(storeSlug, { que: "comprar", total: totals.total, pedido: r.ref, items: quote!.lines.map((l) => ({ id: l.variantId, name: l.name, price: l.price, qty: l.qty })) });
      clear();
      if (mide) {
        // Se deja salir la medición y se entra al pedido con una carga nueva: su dirección es privada y no se mide.
        await new Promise((ok) => setTimeout(ok, 500));
        window.location.href = r.url;
      } else if (r.external) window.location.href = r.url;
      else router.push(r.url);
    });
  }

  const confirm = (
    <>
      {needsAdult ? (
        <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-[6px] border border-t-line px-3.5 py-3 text-[14.5px]">
          <input type="checkbox" required checked={adultOk} onChange={(e) => setAdultOk(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-t-ink)]" />
          <span><b>Soy mayor de 18 años.</b> Tu pedido tiene productos solo para mayores de edad.</span>
        </label>
      ) : null}
      <button disabled={pending || !ship || !pay || (needsAdult && !adultOk)} className={cn(brandBtn, "h-13 w-full text-[16px]")}>
        {pending ? <><Loader2 className="h-5 w-5 animate-spin" /> Confirmando…</> : <><Lock className="h-4 w-4" /> Confirmar pedido · <span className="tabular">{formatARS(totals.total)}</span></>}
      </button>
      <p className="mt-3 text-center text-[12.5px] text-t-ink-2">Al confirmar te mostramos cómo pagar.</p>
    </>
  );

  return (
    <form onSubmit={submit} className={cn(wrap, "max-w-5xl py-8 sm:py-10")}>
      <h1 className="border-b border-t-line pb-4 text-[28px] font-bold tracking-[-0.02em] sm:text-[34px]">Finalizar compra</h1>
      {error ? (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-[6px] border border-bad/30 bg-bad-soft px-4 py-3 font-medium text-bad">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
        </div>
      ) : null}
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_360px]">
        <aside className="self-start rounded-[6px] border border-t-line md:sticky md:top-32 md:order-last">
          <button type="button" onClick={() => setSummaryOpen((v) => !v)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left md:hidden" aria-expanded={summaryOpen}>
            <span className="flex items-center gap-2 text-[15px] font-semibold">
              {summaryOpen ? "Ocultar resumen" : `Ver resumen (${quote.lines.reduce((n, l) => n + l.qty, 0)})`}
              <ChevronDown className={cn("h-4 w-4 transition-transform", summaryOpen && "rotate-180")} />
            </span>
            <span className="tabular text-[17px] font-bold">{formatARS(totals.total)}</span>
          </button>
          <div className={cn("border-t border-t-line px-5 pb-5 md:block md:border-0 md:pt-5", summaryOpen ? "block" : "hidden")}>
            <h2 className="hidden text-[17px] font-bold md:block">Tu pedido</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {quote.lines.map((l) => (
                <li key={l.variantId} className="flex items-center gap-3">
                  <div className="relative w-14 shrink-0">
                    <ProductThumb url={l.image} name={l.name} rounded="rounded-[4px]" />
                    <span className="tabular absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-t-ink px-1 text-[11px] font-bold text-white">{l.qty}</span>
                  </div>
                  <span className="min-w-0 flex-1 text-[14px]">
                    <span className="line-clamp-1 font-medium">{l.name}</span>
                    {l.variantTitle ? <span className="text-t-ink-2">{l.variantTitle}</span> : null}
                  </span>
                  <span className="tabular text-[14px] font-semibold">{formatARS(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2 border-t border-t-line pt-4">
              <input className={cn(input, "h-11 [&:not(:placeholder-shown)]:uppercase")} placeholder="Cupón de descuento" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} aria-label="Cupón" />
              <button type="button" onClick={() => setCoupon(couponInput.trim())} className="h-11 shrink-0 rounded-[6px] border-[1.5px] border-t-ink px-4 text-[14px] font-bold hover:bg-t-soft">Aplicar</button>
            </div>
            {quote.couponError ? <p className="mt-2 text-[13.5px] font-medium text-bad">{quote.couponError}</p> : null}
            {quote.coupon && !usesPromo ? <p className="mt-2 text-[13.5px] font-medium text-ok">Cupón {quote.coupon.code} aplicado</p> : null}
            {quote.coupon && usesPromo ? <p className="mt-2 text-[13.5px] text-t-ink-2">El cupón {quote.coupon.code} no se suma a las promos. Te dejamos la promo, que te conviene más.</p> : null}
            {!quote.coupon && !usesPromo && quote.referralOk && lc ? <p className="mt-2 text-[13.5px] font-medium text-ok">{lc.referredDiscountPercent}% off por invitación, si es tu primera compra</p> : null}
            <dl className="tabular mt-4 space-y-2 border-t border-t-line pt-4 text-[15px]">
              <div className="flex justify-between"><dt className="text-t-ink-2">Subtotal</dt><dd>{formatARS(totals.subtotal)}</dd></div>
              {promoOff ? <div className="flex justify-between gap-4 text-ok"><dt className="min-w-0">{quote.promo.names.join(" + ")}</dt><dd className="shrink-0">− {formatARS(promoOff)}</dd></div> : null}
              {totals.discount - promoOff > 0 ? <div className="flex justify-between text-ok"><dt>{promoOff ? "Otros descuentos" : "Descuentos"}</dt><dd>− {formatARS(totals.discount - promoOff)}</dd></div> : null}
              <div className="flex justify-between"><dt className="text-t-ink-2">Envío</dt><dd>{shipOpt ? (totals.shipping ? formatARS(totals.shipping) : "Gratis") : "—"}</dd></div>
              <div className="flex justify-between border-t border-t-line pt-3 text-[19px] font-bold"><dt>Total</dt><dd>{formatARS(totals.total)}</dd></div>
            </dl>
            <div className="mt-5 hidden md:block">{confirm}</div>
          </div>
        </aside>

        <div className="flex flex-col gap-10">
          <Step n={1} title="Tus datos">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className={lbl}>Nombre y apellido</span><input className={input} value={form.name} onChange={set("name")} autoComplete="name" required /></label>
              <label><span className={lbl}>Email</span><input className={input} type="email" value={form.email} onChange={set("email")} autoComplete="email" required /></label>
              <label><span className={lbl}>Teléfono / WhatsApp</span><input className={input} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" required /></label>
            </div>
          </Step>

          <Step n={2} title="Entrega">
            {quote.shipping.length === 0 ? (
              <p className="rounded-[6px] bg-warn-soft p-4 text-warn">La tienda todavía no configuró formas de entrega. Escribile por WhatsApp para coordinar.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {quote.shipping.map((o) => (
                  <Radio key={o.id} name="ship" checked={ship === o.id} onChange={() => setShip(o.id)} title={o.label} detail={o.detail} right={(usesPromo ? o.price : o.pricePlain) ? formatARS(usesPromo ? o.price : o.pricePlain) : "Gratis"} />
                ))}
              </div>
            )}
            {shipOpt?.needsAddress ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="sm:col-span-2"><span className={lbl}>Dirección (calle, número, piso)</span><input className={input} value={form.address} onChange={set("address")} autoComplete="street-address" required /></label>
                <label><span className={lbl}>Localidad</span><input className={input} value={form.city} onChange={set("city")} autoComplete="address-level2" required={shipOpt.askPostal} /></label>
                {shipOpt.askPostal ? (
                  <>
                    <label><span className={lbl}>Código postal</span><input className={cn(input, "tabular")} value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" maxLength={8} placeholder="2740" required /></label>
                    <label><span className={lbl}>Provincia</span>
                      <select className={input} value={form.province} onChange={set("province")} required>
                        <option value="" disabled>Elegí tu provincia</option>
                        {Object.entries(PROVINCES).sort((a, b) => a[1].localeCompare(b[1], "es")).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </label>
                  </>
                ) : null}
                <label><span className={lbl}>Indicaciones (opcional)</span><input className={input} value={form.shippingNotes} onChange={set("shippingNotes")} placeholder="Timbre, entre calles…" /></label>
              </div>
            ) : null}
          </Step>

          <Step n={3} title="Pago">
            {quote.payments.length === 0 ? (
              <p className="rounded-[6px] bg-warn-soft p-4 text-warn">La tienda todavía no configuró medios de pago.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {quote.payments.map((p) => (
                  <Radio key={p.id} name="pay" checked={pay === p.id} onChange={() => setPay(p.id)} title={p.label} detail={p.detail} />
                ))}
              </div>
            )}
            {lc ? (
              <div className="mt-5 rounded-[6px] border border-t-line p-4">
                <p className="font-semibold">¿Tenés puntos en esta tienda?</p>
                {loyOk ? (
                  ptsCap >= lc.minRedeem && ptsCap > 0 ? (
                    <label className="mt-3 flex cursor-pointer items-start gap-3 text-[15px]">
                      <input type="checkbox" checked={usePts} onChange={(e) => setUsePts(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-t-ink)]" />
                      <span>Usar <b className="tabular">{ptsCap}</b> de tus {loy!.balance} puntos: <b className="tabular text-ok">− {formatARS(ptsCap * lc.pointValueCents)}</b></span>
                    </label>
                  ) : (
                    <p className="mt-2 text-[14px] text-t-ink-2">Tenés {loy!.balance} puntos. Se pueden usar desde {lc.minRedeem} y hasta el {lc.maxRedeemPercent}% de la compra.</p>
                  )
                ) : form.email.trim() ? (
                  <div className="mt-3"><LoyaltyCode key={form.email.trim().toLowerCase()} storeSlug={storeSlug} email={form.email.trim()} onVerified={(s, email) => { setLoy({ ...s, email }); setUsePts(true); }} /></div>
                ) : (
                  <p className="mt-2 text-[14px] text-t-ink-2">Poné tu email arriba y te mandamos un código para usarlos.</p>
                )}
              </div>
            ) : null}
            <label className="mt-4 block"><span className={lbl}>¿Algo que quieras aclarar? (opcional)</span><textarea className={cn(input, "h-auto py-3")} rows={2} value={form.note} onChange={set("note")} /></label>
          </Step>

          <div className="md:hidden">{confirm}</div>
        </div>
      </div>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-[19px] font-bold tracking-[-0.01em]">
        <span className="tabular grid h-7 w-7 place-items-center rounded-full border-[1.5px] border-t-ink text-[13px]">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Radio({ name, checked, onChange, title, detail, right }: { name: string; checked: boolean; onChange: () => void; title: string; detail?: string | null; right?: string }) {
  return (
    <label className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-[6px] border px-4 py-3 transition-colors", checked ? "border-t-ink shadow-[inset_0_0_0_1px_var(--color-t-ink)]" : "border-t-line hover:border-t-line-strong")}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-[var(--color-t-ink)]" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {detail ? <span className="text-[13.5px] text-t-ink-2">{detail}</span> : null}
      </span>
      {right ? <span className="tabular font-semibold">{right}</span> : null}
    </label>
  );
}
