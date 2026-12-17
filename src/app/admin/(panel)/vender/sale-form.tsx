"use client";
import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { Check, Loader2, Minus, Plus, Search, Trash2 } from "lucide-react";
import { Card, Field, Input, MoneyInput, Textarea, buttonClass } from "@/components/ui";
import { ProductThumb } from "@/components/product-thumb";
import type { SaleProduct } from "@/lib/counter-sale";
import { centsToInput, formatARS, parseARS } from "@/lib/domain/money";
import { desplazar } from "@/lib/movimiento";
import { normalizeValue } from "@/lib/domain/colors";
import { Pick } from "../precios/price-form";
import { saleAction } from "./actions";

type Line = { p: SaleProduct; qty: number; price: string };
const newKey = () => `v-${crypto.randomUUID()}`;
const blank = { discount: "", shipping: "", address: "", city: "", name: "", phone: "", email: "", note: "" };

export function SaleForm({ products }: { products: SaleProduct[] }) {
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [channel, setChannel] = useState<"COUNTER" | "WHATSAPP">("COUNTER");
  const [pay, setPay] = useState<"CASH" | "TRANSFER" | "CARD">("CASH");
  const [paid, setPaid] = useState<"yes" | "no">("yes");
  const [delivered, setDelivered] = useState<"yes" | "no">("yes");
  const [f, setF] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  const [sold, setSold] = useState<{ orderId: string; number: number; total: number } | null>(null);
  const [pending, start] = useTransition();
  const key = useRef("");
  const form = useRef<HTMLFormElement>(null);

  const found = useMemo(() => {
    const t = normalizeValue(q);
    if (!t) return products.slice(0, 12);
    const words = t.split(/\s+/);
    return products.filter((p) => {
      const hay = normalizeValue(`${p.name} ${p.title} ${p.sku ?? ""} ${p.barcode ?? ""}`);
      return words.every((w) => hay.includes(w));
    }).slice(0, 30);
  }, [q, products]);

  const subtotal = lines.reduce((s, l) => s + (parseARS(l.price) ?? 0) * l.qty, 0);
  const discount = parseARS(f.discount) ?? 0;
  const ships = channel === "WHATSAPP" && f.address.trim() !== "";
  const total = subtotal - discount + (ships ? (parseARS(f.shipping) ?? 0) : 0);
  const badPrice = lines.some((l) => parseARS(l.price) === null);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  function add(p: SaleProduct) {
    setSold(null); setError(null);
    setLines((ls) => (ls.some((l) => l.p.variantId === p.variantId) ? ls.map((l) => (l.p.variantId === p.variantId ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { p, qty: 1, price: centsToInput(p.price) }]));
  }
  /** El lector de código de barras escribe el código y aprieta Enter. */
  function onEnter() {
    const exact = products.find((p) => p.barcode === q.trim() || p.sku === q.trim()) ?? (found.length === 1 ? found[0] : null);
    if (exact) { add(exact); setQ(""); }
  }
  const change = (id: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.p.variantId === id ? { ...l, ...patch } : l)));

  const save = () => start(async () => {
    setError(null);
    key.current ||= newKey();
    const r = await saleAction({
      key: key.current, channel, paymentMethod: pay, paid: paid === "yes", delivered: paid === "yes" && delivered === "yes" && !ships,
      items: lines.map((l) => ({ variantId: l.p.variantId, qty: l.qty, price: parseARS(l.price) ?? 0 })),
      discount, shippingCost: ships ? (parseARS(f.shipping) ?? 0) : 0, address: ships ? f.address : "", city: ships ? f.city : "",
      name: f.name, phone: f.phone, email: f.email, note: f.note,
    }).catch(() => ({ error: "Se cortó la conexión. Tocá de nuevo: si la venta ya se había guardado, no se duplica." }));
    if ("error" in r) return setError(r.error);
    key.current = "";
    setSold({ ...r, total }); setLines([]); setF(blank); setQ("");
    window.scrollTo({ top: 0 });
  });

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card className={lines.length ? "" : "lg:col-span-2"}>
        {sold ? (
          <div role="status" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-t-[var(--radius-card)] bg-ok-soft px-5 py-4 text-ok">
            <p className="flex items-center gap-2.5 text-[17px] font-bold"><Check className="h-6 w-6" strokeWidth={3} /> Venta #{sold.number} guardada · <span className="tabular">{formatARS(sold.total)}</span></p>
            <Link href={`/admin/pedidos/${sold.orderId}`} className="font-semibold underline underline-offset-4">Ver la venta</Link>
          </div>
        ) : null}
        <div className="border-b border-borde p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-2" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } }} placeholder="Buscar producto o pasar el código de barras" aria-label="Buscar producto" className="pl-9" />
          </div>
        </div>
        {found.length ? (
          <ul className={`grid grid-cols-1 divide-borde max-sm:divide-y sm:gap-1 sm:p-2 ${lines.length ? "" : "md:grid-cols-2"}`}>
            {found.map((p) => {
              const inSale = lines.find((l) => l.p.variantId === p.variantId)?.qty;
              return (
                <li key={p.variantId}>
                  <button type="button" onClick={() => add(p)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-fondo sm:rounded-[10px]">
                    <ProductThumb url={p.image} name={p.name} className="w-14 shrink-0" rounded="rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="block truncate text-[14px] text-texto-2">{p.title ? `${p.title} · ` : ""}{p.stock === null ? "Sin control de stock" : p.stock > 0 ? `Quedan ${p.stock}` : "Sin stock"}</span>
                    </span>
                    <span className="tabular shrink-0 font-semibold">{formatARS(p.price)}</span>
                    <span className={`tabular grid h-8 w-8 shrink-0 place-items-center rounded-full text-[15px] font-bold ${inSale ? "bg-accion text-white" : "bg-relleno"}`}>{inSale ?? <Plus className="h-4 w-4" aria-hidden />}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : <p className="px-5 py-10 text-center text-texto-2">No hay ningún producto con “{q}”.</p>}
        {lines.length ? (
          <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 rounded-b-[var(--radius-card)] border-t border-borde bg-superficie p-3 lg:hidden">
            <button type="button" onClick={() => form.current?.scrollIntoView({ behavior: desplazar() })} className={buttonClass("primary", "lg", "w-full")}>
              Seguir con {lines.reduce((n, l) => n + l.qty, 0)} {lines.reduce((n, l) => n + l.qty, 0) === 1 ? "producto" : "productos"} · <span className="tabular">{formatARS(Math.max(0, total))}</span>
            </button>
          </div>
        ) : null}
      </Card>

      {lines.length ? (
        <Card className="lg:sticky lg:top-6">
          <form ref={form} onSubmit={(e) => { e.preventDefault(); save(); }} className="scroll-mt-28 flex flex-col gap-5 p-5">
            {error ? <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-3 text-[15px] font-medium text-bad">{error}</p> : null}
            <ul className="flex flex-col gap-4">
              {lines.map((l) => (
                <li key={l.p.variantId}>
                  <p className="flex items-start justify-between gap-3 font-semibold">
                    <span>{l.p.name}{l.p.title ? <span className="font-normal text-texto-2"> · {l.p.title}</span> : null}</span>
                    <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x !== l))} aria-label={`Sacar ${l.p.name}`} className="-m-2 grid h-10 w-10 shrink-0 place-items-center text-texto-2 hover:text-bad"><Trash2 className="h-[18px] w-[18px]" /></button>
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="flex items-center rounded-[var(--radius-control)] bg-relleno">
                      <button type="button" aria-label="Uno menos" disabled={l.qty <= 1} onClick={() => change(l.p.variantId, { qty: l.qty - 1 })} className="grid h-11 w-10 place-items-center disabled:opacity-40"><Minus className="h-4 w-4" /></button>
                      <span className="tabular w-7 text-center font-bold">{l.qty}</span>
                      <button type="button" aria-label="Uno más" disabled={l.qty >= 999} onClick={() => change(l.p.variantId, { qty: l.qty + 1 })} className="grid h-11 w-10 place-items-center"><Plus className="h-4 w-4" /></button>
                    </span>
                    <MoneyInput value={l.price} onChange={(e) => change(l.p.variantId, { price: e.target.value })} aria-label={`Precio de ${l.p.name}`} aria-invalid={parseARS(l.price) === null} className="min-w-0 flex-1" />
                  </div>
                  {l.p.stock !== null && l.qty > l.p.stock ? <p className="mt-1.5 text-[14px] font-medium text-warn">Según tu stock {l.p.stock > 0 ? `quedan ${l.p.stock}` : "no queda ninguno"}.</p> : null}
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-4 border-t border-borde pt-5">
              <Pick label="Dónde" value={channel} onChange={setChannel} options={[["COUNTER", "En el local"], ["WHATSAPP", "WhatsApp"]]} />
              <Pick label="Cómo paga" value={pay} onChange={setPay} options={[["CASH", "Efectivo"], ["TRANSFER", "Transfer."], ["CARD", "Tarjeta o QR"]]} />
              <div className="flex flex-wrap gap-4">
                <Pick label="¿Ya pagó?" value={paid} onChange={setPaid} options={[["yes", "Sí"], ["no", "Todavía no"]]} />
                {paid === "yes" && !ships ? <Pick label="¿Se lo llevó?" value={delivered} onChange={setDelivered} options={[["yes", "Sí"], ["no", "No"]]} /> : null}
              </div>
              <Field label="Descuento (opcional)" htmlFor="discount"><MoneyInput id="discount" value={f.discount} onChange={set("discount")} placeholder="0" /></Field>
            </div>

            <details className="border-t border-borde pt-4" open={channel === "WHATSAPP" || undefined}>
              <summary className="cursor-pointer py-1 font-semibold">Datos del cliente (opcional)</summary>
              <div className="mt-3 flex flex-col gap-3">
                <Field label="Nombre" htmlFor="name"><Input id="name" value={f.name} onChange={set("name")} maxLength={120} /></Field>
                <Field label="WhatsApp" htmlFor="phone"><Input id="phone" type="tel" value={f.phone} onChange={set("phone")} maxLength={40} /></Field>
                <Field label="Email" htmlFor="email" hint="Con el email queda en tu lista de clientes y suma puntos, si los usás."><Input id="email" type="email" value={f.email} onChange={set("email")} /></Field>
                {channel === "WHATSAPP" ? (
                  <>
                    <Field label="Dirección, si se lo mandás" htmlFor="address"><Input id="address" value={f.address} onChange={set("address")} maxLength={200} /></Field>
                    {ships ? (
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Localidad" htmlFor="city"><Input id="city" value={f.city} onChange={set("city")} maxLength={100} /></Field>
                        <Field label="Costo de envío" htmlFor="shipping"><MoneyInput id="shipping" value={f.shipping} onChange={set("shipping")} placeholder="0" /></Field>
                      </div>
                    ) : null}
                  </>
                ) : null}
                <Field label="Nota interna" htmlFor="note"><Textarea id="note" rows={2} value={f.note} onChange={set("note")} maxLength={500} className="min-h-16" /></Field>
              </div>
            </details>

            <div className="border-t border-borde pt-4">
              <p className="flex items-baseline justify-between"><span className="font-semibold">Total</span><span className="tabular font-display text-[32px] leading-none">{formatARS(Math.max(0, total))}</span></p>
              <button disabled={pending || badPrice || discount > subtotal} className={buttonClass("primary", "lg", "mt-4 h-13 w-full text-[17px]")}>
                {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} {pending ? "Guardando…" : "Guardar venta"}
              </button>
              {discount > subtotal ? <p className="mt-2 text-[14px] font-medium text-bad">El descuento es mayor que la venta.</p> : badPrice ? <p className="mt-2 text-[14px] font-medium text-bad">Revisá los precios.</p> : null}
              <p className="mt-3 text-[14px] text-texto-2">Las promociones de la tienda no se aplican solas acá: usá el precio o el descuento.</p>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
