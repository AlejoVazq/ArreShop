"use client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, Field, Input, MoneyInput, Select, buttonClass } from "@/components/ui";
import { formatARS, parseARS } from "@/lib/domain/money";
import { ROUNDINGS, type PriceOp } from "@/lib/domain/price-bulk";
import { cn } from "@/lib/utils";
import { applyPricesAction, previewPricesAction, type Preview } from "./actions";

export function PriceForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [cat, setCat] = useState("");
  const [dir, setDir] = useState<PriceOp["dir"]>("up");
  const [unit, setUnit] = useState<PriceOp["unit"]>("percent");
  const [value, setValue] = useState("");
  const [round, setRound] = useState(100);
  const [asOffer, setAsOffer] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const num = unit === "percent" ? Number(value.replace(",", ".")) : (parseARS(value) ?? 0);
  const op: PriceOp = { dir, unit, value: Number.isFinite(num) ? num : 0, round, asOffer: dir === "down" && asOffer };
  /** Cualquier cambio en los datos invalida lo que se estaba mirando. */
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPreview(null); setError(null); };

  const look = () => start(async () => {
    setError(null);
    const r = await previewPricesAction(cat, op);
    if ("error" in r) { setPreview(null); setError(r.error); } else setPreview(r);
  });
  const apply = () => start(async () => {
    const r = await applyPricesAction(cat, op, preview!.key);
    setPreview(null);
    if ("error" in r) return setError(r.error);
    setValue("");
    toast.success(r.count === 1 ? "Cambió 1 precio" : `Cambiaron ${r.count} precios`);
  });

  return (
    <Card>
      <form onSubmit={(e) => { e.preventDefault(); look(); }} className="flex flex-col gap-5 p-5">
        {error ? <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-3 text-[15px] font-medium text-bad">{error}</p> : null}
        <Field label="Qué productos" htmlFor="cat">
          <Select id="cat" value={cat} onChange={(e) => edit(setCat)(e.target.value)} className="max-w-md">
            <option value="">Todos los productos</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="none">Los que no tienen categoría</option>
          </Select>
        </Field>
        <div className="flex flex-wrap items-end gap-3">
          <Pick label="Qué hacer" value={dir} onChange={edit(setDir)} options={[["up", "Subir"], ["down", "Bajar"]]} />
          <Pick label="Cómo" value={unit} onChange={(v) => { edit(setUnit)(v); setValue(""); }} options={[["percent", "Porcentaje"], ["amount", "Monto fijo"]]} />
          <Field label="Cuánto" htmlFor="value" className="w-36">
            {unit === "percent" ? (
              <span className="relative">
                <Input id="value" inputMode="decimal" value={value} onChange={(e) => edit(setValue)(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="10" className="tabular pr-8" required />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-texto-2">%</span>
              </span>
            ) : (
              <MoneyInput id="value" value={value} onChange={(e) => edit(setValue)(e.target.value)} placeholder="500" required />
            )}
          </Field>
          <Field label="Redondear a" htmlFor="round">
            <Select id="round" value={round} onChange={(e) => edit(setRound)(Number(e.target.value))}>
              {ROUNDINGS.map((r) => <option key={r} value={r}>{r ? `Múltiplos de $ ${r}` : "Sin redondear"}</option>)}
            </Select>
          </Field>
        </div>
        {dir === "down" ? (
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={asOffer} onChange={(e) => edit(setAsOffer)(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[var(--color-accion)]" />
            <span><b className="block font-semibold">Mostrarlo como oferta</b><span className="text-[14px] text-texto-2">El precio de hoy queda tachado al lado del nuevo.</span></span>
          </label>
        ) : null}
        {preview ? null : (
          <button disabled={pending} className={buttonClass("primary", "lg", "self-start max-sm:w-full")}>{pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} Ver cómo queda</button>
        )}
      </form>

      {preview ? (
        <div className="border-t border-borde">
          {preview.count ? (
            <>
              <p className="px-5 pt-5 text-[17px] font-bold">{preview.count === 1 ? "Cambia 1 precio" : `Cambian ${preview.count} precios`}. Todavía no se guardó nada.</p>
              <ul className="mt-3 max-h-[420px] divide-y divide-borde overflow-y-auto border-y border-borde">
                {preview.sample.map((r, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-4 px-5 py-2.5">
                    <span className="min-w-0 truncate">{r.name}</span>
                    <span className="tabular shrink-0 text-right">
                      <span className="text-texto-2">{formatARS(r.from)} → </span><b>{formatARS(r.to)}</b>
                      {r.strike ? <span className="block text-[13px] text-texto-2">tachado: {formatARS(r.strike)}</span> : null}
                    </span>
                  </li>
                ))}
                {preview.count > preview.sample.length ? <li className="px-5 py-3 text-texto-2">y {preview.count - preview.sample.length} más</li> : null}
              </ul>
              <div className="flex flex-wrap gap-3 p-5">
                <button type="button" onClick={apply} disabled={pending} className={buttonClass("primary", "lg", "max-sm:w-full")}>{pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} {preview.count === 1 ? "Cambiar el precio" : `Cambiar ${preview.count} precios`}</button>
                <button type="button" onClick={() => setPreview(null)} disabled={pending} className={buttonClass("secondary", "lg", "max-sm:w-full")}>Volver</button>
              </div>
            </>
          ) : <p className="p-5 text-texto-2">Con esos datos no cambia ningún precio.</p>}
        </div>
      ) : null}
    </Card>
  );
}

export function Pick<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex rounded-[var(--radius-control)] bg-relleno p-1">
        {options.map(([v, text]) => (
          <label key={v} className={cn("flex h-9 cursor-pointer items-center rounded-[8px] px-3.5 text-[15px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accion", value === v ? "bg-accion text-white" : "text-texto")}>
            <input type="radio" name={label} checked={value === v} onChange={() => onChange(v)} className="sr-only" />{text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
