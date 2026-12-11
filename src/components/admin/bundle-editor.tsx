"use client";
import { Plus, Trash2 } from "lucide-react";
import { Input, Select, buttonClass } from "@/components/ui";
import { bundleSavings } from "@/lib/domain/bundles";
import { formatARS } from "@/lib/domain/money";

export type BundleOption = { variantId: string; label: string; price: number; stock: number | null };
export type BundleRow = { variantId: string; qty: string };

/** Componentes del combo: qué productos lleva y cuántos; muestra el ahorro frente a comprarlos por separado. */
export function BundleEditor({ options, rows, onChange, priceCents }: { options: BundleOption[]; rows: BundleRow[]; onChange: (r: BundleRow[]) => void; priceCents: number | null }) {
  const byId = new Map(options.map((o) => [o.variantId, o]));
  const items = rows.flatMap((r) => { const o = byId.get(r.variantId); const q = parseInt(r.qty, 10); return o && q > 0 ? [{ qty: q, price: o.price }] : []; });
  const { separate, savings } = bundleSavings(priceCents ?? 0, items);
  const set = (i: number, p: Partial<BundleRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));

  if (!options.length) return <p className="text-[14.5px] text-tinta-2">Primero cargá los productos que va a llevar el combo.</p>;
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <li key={i} className="flex items-center gap-2">
            <Select aria-label="Producto del combo" value={r.variantId} onChange={(e) => set(i, { variantId: e.target.value })} className="min-w-0 flex-1">
              <option value="">Elegí un producto…</option>
              {options.map((o) => <option key={o.variantId} value={o.variantId}>{o.label} · {formatARS(o.price)}{o.stock !== null ? ` · stock ${o.stock}` : ""}</option>)}
            </Select>
            <Input aria-label="Unidades" className="h-11 w-20 tabular" inputMode="numeric" value={r.qty} onChange={(e) => set(i, { qty: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
            <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label="Sacar del combo">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      {rows.length < 20 ? (
        <button type="button" onClick={() => onChange([...rows, { variantId: "", qty: "1" }])} className={buttonClass("ghost", "sm", "self-start text-verde")}>
          <Plus className="h-4 w-4" /> Agregar producto
        </button>
      ) : null}
      {items.length ? (
        <p className="rounded-[4px] bg-papel-2 px-3 py-2.5 text-[14.5px]">
          Por separado: <b className="tabular">{formatARS(separate)}</b>
          {savings > 0 ? <> · el cliente ahorra <b className="tabular text-verde">{formatARS(savings)}</b></> : priceCents && priceCents > separate ? <> · <span className="text-bad">el combo sale más caro que por separado</span></> : null}
        </p>
      ) : null}
      <p className="text-[13px] text-tinta-2">El combo no tiene stock propio: se puede vender mientras haya de todos sus productos, y al venderlo se descuentan.</p>
    </div>
  );
}
