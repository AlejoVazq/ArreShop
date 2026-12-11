"use client";
import { useActionState, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { Card, CardHeader, Field, Input, MoneyInput, Select, Textarea, buttonClass } from "@/components/ui";
import type { ActionResult } from "@/components/ui/action-form";
import { centsToInput, parseARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

type Variant = { id?: string; optionValues: string[]; price: string; stock: string; sku: string; stockOriginal?: number | null };
type Option = { name: string; values: string[] };
export type ProductFormInitial = {
  id?: string;
  name: string;
  description: string;
  price: number | null;
  comparePrice: number | null;
  categoryId: string | null;
  published: boolean;
  featured: boolean;
  images: string[];
  options: Option[];
  variants: { id?: string; optionValues: string[]; price: number | null; stock: number | null; sku: string | null }[];
};

function combos(opts: Option[]): string[][] {
  return opts.reduce<string[][]>((acc, o) => acc.flatMap((a) => o.values.map((v) => [...a, v])), [[]]);
}

export function ProductForm({
  initial,
  categories,
  action,
}: {
  initial: ProductFormInitial;
  categories: { id: string; name: string }[];
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
}) {
  const [state, formAction] = useActionState(action, null);
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(centsToInput(initial.price));
  const [compare, setCompare] = useState(centsToInput(initial.comparePrice));
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? "");
  const [published, setPublished] = useState(initial.published);
  const [featured, setFeatured] = useState(initial.featured);
  const [images, setImages] = useState<string[]>(initial.images);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [hasVariants, setHasVariants] = useState(initial.options.length > 0);
  const [options, setOptions] = useState<Option[]>(initial.options.length ? initial.options : [{ name: "Talle", values: [] }]);
  const [variants, setVariants] = useState<Variant[]>(
    initial.variants.map((v) => ({ id: v.id, optionValues: v.optionValues, price: centsToInput(v.price), stock: v.stock === null ? "" : String(v.stock), sku: v.sku ?? "", stockOriginal: v.stock })),
  );
  const fileRef = useRef<HTMLInputElement>(null);

  // Variantes derivadas de las opciones, conservando datos cargados
  const activeOptions = hasVariants ? options.filter((o) => o.name.trim() && o.values.length) : [];
  const rows: Variant[] = useMemo(() => {
    const keys = activeOptions.length ? combos(activeOptions) : [[]];
    return keys.map((k) => {
      const found = variants.find((v) => v.optionValues.join("|") === k.join("|"));
      return found ?? { optionValues: k, price: "", stock: "", sku: "" };
    });
  }, [activeOptions, variants]);

  function updateRow(i: number, patch: Partial<Variant>) {
    const row = { ...rows[i], ...patch };
    setVariants((prev) => {
      const others = prev.filter((v) => v.optionValues.join("|") !== row.optionValues.join("|"));
      return [...others, row];
    });
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setUploadError(null);
    const fd = new FormData();
    Array.from(files).slice(0, 10 - images.length).forEach((f) => fd.append("file", f));
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) setUploadError(json.error || "No se pudo subir la imagen");
      else setImages((p) => [...p, ...json.urls]);
    } catch {
      setUploadError("No se pudo subir la imagen. Revisá tu conexión.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const priceCents = parseARS(price);
  const payload = JSON.stringify({
    name,
    description: description.trim() || null,
    price: priceCents,
    comparePrice: parseARS(compare),
    categoryId: categoryId || null,
    published,
    featured,
    images,
    options: activeOptions,
    variants: rows.map((r) => ({
      id: r.id,
      optionValues: r.optionValues,
      price: parseARS(r.price),
      stock: r.stock.trim() === "" ? null : Math.max(0, parseInt(r.stock, 10) || 0),
      stockOriginal: r.stockOriginal,
      sku: r.sku.trim() || null,
    })),
  });

  return (
    <form action={formAction} className="pb-24">
      <input type="hidden" name="id" value={initial.id ?? ""} />
      <input type="hidden" name="payload" value={payload} />
      {state?.error ? (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-[10px] bg-bad-soft px-3.5 py-3 text-[14.5px] font-medium text-bad">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex flex-col gap-4 p-5">
              <Field label="Nombre" htmlFor="name">
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ej: Remera básica de algodón" />
              </Field>
              <Field label="Descripción" htmlFor="desc" hint="Contá materiales, medidas, cuidados. Ayuda a vender.">
                <Textarea id="desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="Fotos" description="La primera es la portada. Hasta 10 fotos." />
            <div className="p-5">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {images.map((url, i) => (
                  <div key={url} className="group relative aspect-square overflow-hidden rounded-[10px] bg-paper-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    {i === 0 ? <span className="absolute left-1.5 top-1.5 rounded-md bg-char/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">Portada</span> : null}
                    <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      <span className="flex gap-1">
                        <IconBtn label="Mover a la izquierda" disabled={i === 0} onClick={() => setImages((p) => swap(p, i, i - 1))}>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </IconBtn>
                        <IconBtn label="Mover a la derecha" disabled={i === images.length - 1} onClick={() => setImages((p) => swap(p, i, i + 1))}>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </IconBtn>
                      </span>
                      <IconBtn label="Quitar foto" onClick={() => setImages((p) => p.filter((_, j) => j !== i))}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                  </div>
                ))}
                {images.length < 10 ? (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      upload(e.dataTransfer.files);
                    }}
                    className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[10px] border-2 border-dashed border-line-strong text-[13px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                  >
                    {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
                    {uploading ? "Subiendo…" : "Agregar fotos"}
                  </button>
                ) : null}
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
              {uploadError ? <p className="mt-3 text-sm font-medium text-bad">{uploadError}</p> : null}
            </div>
          </Card>

          <Card>
            <CardHeader title="Precio" />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Precio de venta" htmlFor="price">
                <MoneyInput id="price" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" required />
              </Field>
              <Field label="Precio anterior (opcional)" htmlFor="compare" hint="Se muestra tachado, para marcar una oferta.">
                <MoneyInput id="compare" value={compare} onChange={(e) => setCompare(e.target.value)} placeholder="0" />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="Stock y variantes" description="Dejá el stock vacío si no querés controlarlo." />
            <div className="flex flex-col gap-4 p-5">
              <label className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-ink)]" checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} />
                <span className="font-semibold">Este producto tiene variantes (talle, color, sabor…)</span>
              </label>

              {hasVariants ? (
                <div className="flex flex-col gap-3">
                  {options.map((o, i) => (
                    <OptionEditor
                      key={i}
                      option={o}
                      onChange={(no) => setOptions((p) => p.map((x, j) => (j === i ? no : x)))}
                      onRemove={() => setOptions((p) => p.filter((_, j) => j !== i))}
                    />
                  ))}
                  {options.length < 3 ? (
                    <button type="button" onClick={() => setOptions((p) => [...p, { name: p.length === 1 ? "Color" : "", values: [] }])} className={buttonClass("ghost", "sm", "self-start text-ink")}>
                      <Plus className="h-4 w-4" /> Agregar otra opción
                    </button>
                  ) : null}
                </div>
              ) : null}

              <div className="overflow-x-auto rounded-[10px] border border-line">
                <table className="w-full min-w-[520px] text-[14.5px]">
                  <thead className="bg-paper text-left text-[13px] text-muted">
                    <tr>
                      {activeOptions.length ? <th className="px-3 py-2 font-semibold">Variante</th> : null}
                      <th className="px-3 py-2 font-semibold">Stock</th>
                      {activeOptions.length ? <th className="px-3 py-2 font-semibold">Precio propio</th> : null}
                      <th className="px-3 py-2 font-semibold">Código (SKU)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((r, i) => (
                      <tr key={r.optionValues.join("|") || "default"}>
                        {activeOptions.length ? <td className="px-3 py-2 font-medium">{r.optionValues.join(" / ")}</td> : null}
                        <td className="px-3 py-2">
                          <Input className="h-9 w-24 tabular" inputMode="numeric" placeholder="∞" value={r.stock} onChange={(e) => updateRow(i, { stock: e.target.value.replace(/\D/g, "") })} aria-label="Stock" />
                        </td>
                        {activeOptions.length ? (
                          <td className="px-3 py-2">
                            <MoneyInput className="w-32 [&_input]:h-9" placeholder={price || "Igual"} value={r.price} onChange={(e) => updateRow(i, { price: e.target.value })} aria-label="Precio propio" />
                          </td>
                        ) : null}
                        <td className="px-3 py-2">
                          <Input className="h-9 w-36" value={r.sku} onChange={(e) => updateRow(i, { sku: e.target.value })} aria-label="SKU" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Visibilidad" />
            <div className="flex flex-col gap-3 p-5">
              <Check checked={published} onChange={setPublished} label="Mostrar en la tienda" hint="Si lo apagás, queda guardado pero nadie lo ve." />
              <Check checked={featured} onChange={setFeatured} label="Destacado en el inicio" />
            </div>
          </Card>
          <Card>
            <CardHeader title="Categoría" />
            <div className="p-5">
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Categoría">
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <a href="/admin/categorias" className="mt-2 inline-block text-[13px] font-semibold text-ink hover:underline">
                Administrar categorías
              </a>
            </div>
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur lg:left-[260px]">
        <div className="mx-auto flex max-w-[1120px] items-center justify-end gap-3 px-4 py-3 sm:px-8">
          <a href="/admin/productos" className={buttonClass("ghost")}>
            Cancelar
          </a>
          <Save />
        </div>
      </div>
    </form>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary", "md", "min-w-36")}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {pending ? "Guardando…" : "Guardar producto"}
    </button>
  );
}

function swap<T>(arr: T[], a: number, b: number) {
  const c = [...arr];
  [c[a], c[b]] = [c[b], c[a]];
  return c;
}

function IconBtn({ children, label, onClick, disabled }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid h-7 w-7 place-items-center rounded-md bg-white/95 text-char shadow disabled:opacity-40">
      {children}
    </button>
  );
}

function Check({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-ink)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block font-semibold">{label}</span>
        {hint ? <span className="text-[13px] text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function OptionEditor({ option, onChange, onRemove }: { option: Option; onChange: (o: Option) => void; onRemove: () => void }) {
  const [draft, setDraft] = useState("");
  function add() {
    const vals = draft.split(",").map((s) => s.trim()).filter(Boolean).filter((v) => !option.values.includes(v));
    if (vals.length) onChange({ ...option, values: [...option.values, ...vals] });
    setDraft("");
  }
  return (
    <div className="rounded-[12px] border border-line bg-paper p-3">
      <div className="flex items-center gap-2">
        <Input className="h-9 max-w-44 font-semibold" placeholder="Nombre (ej: Talle)" value={option.name} onChange={(e) => onChange({ ...option, name: e.target.value })} aria-label="Nombre de la opción" />
        <button type="button" onClick={onRemove} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-white hover:text-bad" aria-label="Quitar opción">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {option.values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[13.5px] font-medium shadow-[0_0_0_1px_var(--color-line)]">
            {v}
            <button type="button" aria-label={`Quitar ${v}`} onClick={() => onChange({ ...option, values: option.values.filter((x) => x !== v) })} className="text-muted hover:text-bad">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
        <input
          className={cn("h-8 min-w-40 flex-1 rounded-md bg-transparent px-1 text-[15px] outline-none placeholder:text-muted/80")}
          placeholder={option.values.length ? "Agregar otro…" : "Escribí un valor y Enter (ej: S, M, L)"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
        />
      </div>
    </div>
  );
}
