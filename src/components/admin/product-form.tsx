"use client";
import { desplazar } from "@/lib/movimiento";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { AlertCircle, ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";
import type { VerticalForForm } from "@/lib/verticals";
import { Card, CardHeader, Field, Input, MoneyInput, Select, Textarea, buttonClass } from "@/components/ui";
import type { ActionResult } from "@/components/ui/action-form";
import { isColorOption, normalizeValue } from "@/lib/domain/colors";
import { centsToInput, parseARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";
import { BundleEditor, type BundleOption, type BundleRow } from "./bundle-editor";

type Variant = { id?: string; optionValues: string[]; price: string; stock: string; sku: string; barcode: string; stockOriginal?: number | null };
/** color null = la foto sirve para todos los colores. */
type FormImage = { url: string; color: string | null };
type Option = { name: string; values: string[] };
const SIZE = { weightGrams: "Peso (gramos)", heightCm: "Alto (cm)", widthCm: "Ancho (cm)", lengthCm: "Largo (cm)" } as const;
type SizeKey = keyof typeof SIZE;
const SIZE_KEYS = Object.keys(SIZE) as SizeKey[];
export type ProductFormInitial = {
  id?: string;
  name: string;
  description: string;
  price: number | null;
  comparePrice: number | null;
  categoryId: string | null;
  published: boolean;
  featured: boolean;
  images: FormImage[];
  sizeChartId?: string | null;
  options: Option[];
  variants: { id?: string; optionValues: string[]; price: number | null; stock: number | null; sku: string | null; barcode: string | null }[];
  attributes: Record<string, string | boolean>;
  ageRestricted: boolean;
  size?: Record<SizeKey, number | null>;
  kind?: "SIMPLE" | "BUNDLE";
  bundleItems?: { variantId: string; qty: number }[];
};

/** Código interno de 13 dígitos (prefijo 200, uso en el local) con dígito verificador EAN-13. */
export function internalBarcode(): string {
  const body = "200" + Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join("");
  const sum = [...body].reduce((acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1), 0);
  return body + ((10 - (sum % 10)) % 10);
}

function combos(opts: Option[]): string[][] {
  return opts.reduce<string[][]>((acc, o) => acc.flatMap((a) => o.values.map((v) => [...a, v])), [[]]);
}

export function ProductForm({
  initial,
  categories,
  vertical,
  action,
  bundleOptions = [],
  sizeCharts = [],
  describe,
}: {
  initial: ProductFormInitial;
  categories: { id: string; name: string }[];
  vertical: VerticalForForm;
  /** Variantes de productos simples de la tienda, para armar combos. */
  bundleOptions?: BundleOption[];
  sizeCharts?: { id: string; name: string }[];
  /** Escribir la descripción con ayuda. Sin esto, el botón no aparece. */
  describe?: (p: { name: string; category?: string; details?: string; options?: string; image?: string }) => Promise<{ text: string } | { error: string }>;
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
}) {
  const [state, formAction] = useActionState(action, null);
  const errorRef = useRef<HTMLDivElement>(null);
  // El error se muestra arriba y el botón de guardar está abajo: lo traemos a la vista.
  useEffect(() => {
    if (state?.error) errorRef.current?.scrollIntoView({ behavior: desplazar(), block: "center" });
  }, [state]);
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(centsToInput(initial.price));
  const [compare, setCompare] = useState(centsToInput(initial.comparePrice));
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? "");
  const [published, setPublished] = useState(initial.published);
  const [featured, setFeatured] = useState(initial.featured);
  const [attributes, setAttributes] = useState<Record<string, string | boolean>>(initial.attributes);
  const [ageRestricted, setAgeRestricted] = useState(initial.ageRestricted);
  const [isBundle, setIsBundle] = useState(initial.kind === "BUNDLE");
  const [bundleRows, setBundleRows] = useState<BundleRow[]>(
    initial.bundleItems?.length ? initial.bundleItems.map((b) => ({ variantId: b.variantId, qty: String(b.qty) })) : [{ variantId: "", qty: "1" }],
  );
  const setAttr = (k: string, v: string | boolean) => setAttributes((a) => ({ ...a, [k]: v }));
  const [images, setImages] = useState<FormImage[]>(initial.images);
  const [sizeChartId, setSizeChartId] = useState(initial.sizeChartId ?? "");
  const [size, setSize] = useState<Record<SizeKey, string>>(() => Object.fromEntries(SIZE_KEYS.map((k) => [k, initial.size?.[k]?.toString() ?? ""])) as Record<SizeKey, string>);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [hasVariants, setHasVariants] = useState(initial.options.length > 0);
  const [options, setOptions] = useState<Option[]>(initial.options.length ? initial.options : [{ name: "Talle", values: [] }]);
  const [variants, setVariants] = useState<Variant[]>(
    initial.variants.map((v) => ({ id: v.id, optionValues: v.optionValues, price: centsToInput(v.price), stock: v.stock === null ? "" : String(v.stock), sku: v.sku ?? "", barcode: v.barcode ?? "", stockOriginal: v.stock })),
  );
  const fileRef = useRef<HTMLInputElement>(null);

  // Variantes derivadas de las opciones, conservando datos cargados
  const activeOptions = hasVariants ? options.filter((o) => o.name.trim() && o.values.length) : [];
  const colors = isBundle ? [] : (activeOptions.find((o) => isColorOption(o.name))?.values ?? []);
  const rows: Variant[] = useMemo(() => {
    const keys = activeOptions.length ? combos(activeOptions) : [[]];
    return keys.map((k) => {
      const found = variants.find((v) => v.optionValues.join("|") === k.join("|"));
      return found ?? { optionValues: k, price: "", stock: "", sku: "", barcode: "" };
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
      else setImages((p) => [...p, ...(json.urls as string[]).map((url) => ({ url, color: null }))]);
    } catch {
      setUploadError("No se pudo subir la imagen. Revisá tu conexión.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const [writing, setWriting] = useState(false);
  async function write() {
    setWriting(true);
    const r = await describe!({
      name, category: categories.find((c) => c.id === categoryId)?.name, image: images[0]?.url,
      details: [description, ...vertical.attributeFields.map((f) => { const v = attributes[f.key]; return v === undefined || v === "" ? "" : `${f.label}: ${v === true ? "sí" : v === false ? "no" : v}`; })].filter(Boolean).join(". "),
      options: activeOptions.map((o) => `${o.name}: ${o.values.join(", ")}`).join(". "),
    }).catch(() => ({ error: "No pudimos escribirla ahora. Probá más tarde." }));
    setWriting(false);
    if ("error" in r) return void toast.error(r.error, { duration: 9000 });
    const before = description;
    setDescription(r.text);
    toast.success("Descripción lista. Leela antes de guardar.", before.trim() ? { action: { label: "Deshacer", onClick: () => setDescription(before) }, duration: 10_000 } : undefined);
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
    sizeChartId: sizeChartId || null,
    attributes,
    ageRestricted,
    ...Object.fromEntries(SIZE_KEYS.map((k) => [k, parseInt(size[k], 10) || null])),
    kind: isBundle ? "BUNDLE" : "SIMPLE",
    bundleItems: isBundle ? bundleRows.filter((b) => b.variantId).map((b) => ({ variantId: b.variantId, qty: parseInt(b.qty, 10) || 0 })) : [],
    options: activeOptions,
    variants: rows.map((r) => ({
      id: r.id,
      optionValues: r.optionValues,
      price: parseARS(r.price),
      stock: r.stock.trim() === "" ? null : Math.max(0, parseInt(r.stock, 10) || 0),
      stockOriginal: r.stockOriginal,
      sku: r.sku.trim() || null,
      barcode: r.barcode.trim() || null,
    })),
  });

  return (
    <form action={formAction} className="pb-24">
      <input type="hidden" name="id" value={initial.id ?? ""} />
      <input type="hidden" name="payload" value={payload} />
      {state?.error ? (
        <div ref={errorRef} role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-bad/30 bg-bad-soft px-3.5 py-3 text-[14.5px] font-medium text-bad">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <div className="flex flex-col gap-4 p-5">
              <Field label="Nombre" htmlFor="name">
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ej: Remera básica de algodón" />
              </Field>
              <Field label="Descripción" htmlFor="desc" hint="Contá materiales, medidas, cuidados. Ayuda a vender.">
                <Textarea id="desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
              </Field>
              {describe ? (
                <button type="button" onClick={write} disabled={writing} className={buttonClass("secondary", "md", "self-start")}>
                  {writing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {writing ? "Escribiendo…" : description.trim() ? "Mejorar la descripción" : "Escribirla por mí"}
                </button>
              ) : null}
            </div>
          </Card>

          <Card>
            <CardHeader title="Fotos" description={colors.length > 1 ? "La primera es la portada. Elegí qué color muestra cada foto: al elegirlo, la tienda salta a esa." : "La primera es la portada. Hasta 10 fotos."} />
            <div className="p-5">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {images.map(({ url, color }, i) => (
                  <div key={url} className="flex min-w-0 flex-col gap-1.5">
                  <div className="group relative aspect-square overflow-hidden rounded-lg bg-fondo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    {i === 0 ? <span className="absolute left-1.5 top-1.5 rounded-lg bg-texto/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">Portada</span> : null}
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
                  {colors.length > 1 ? (
                    <select
                      aria-label={`Color de la foto ${i + 1}`}
                      value={colors.find((c) => color && normalizeValue(c) === normalizeValue(color)) ?? ""}
                      onChange={(e) => setImages((p) => p.map((x, j) => (j === i ? { ...x, color: e.target.value || null } : x)))}
                      className="h-9 w-full min-w-0 rounded-lg border border-borde-fuerte bg-white px-1.5 text-[13.5px] focus:border-accion focus:outline-none"
                    >
                      <option value="">Todos los colores</option>
                      {colors.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : null}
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
                    className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-borde-fuerte text-[13px] font-semibold text-texto-2 transition-colors hover:border-accion hover:text-accion"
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

          {vertical.attributeFields.length ? (
            <Card>
              <CardHeader title={vertical.specsTitle} description="Se muestra en la ficha del producto. Completá solo lo que aplique." />
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                {vertical.attributeFields.map((f) => {
                  const val = attributes[f.key];
                  const id = `attr-${f.key}`;
                  return (
                    <Field key={f.key} label={f.label} htmlFor={id}>
                      {f.type === "select" ? (
                        <Select id={id} value={typeof val === "string" ? val : ""} onChange={(e) => setAttr(f.key, e.target.value)}>
                          <option value="">Sin dato</option>
                          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </Select>
                      ) : f.type === "boolean" ? (
                        <Select id={id} value={val === true ? "si" : val === false ? "no" : ""} onChange={(e) => setAttr(f.key, e.target.value === "si" ? true : e.target.value === "no" ? false : "")}>
                          <option value="">Sin dato</option>
                          <option value="si">Sí</option>
                          <option value="no">No</option>
                        </Select>
                      ) : (
                        <Input id={id} value={typeof val === "string" ? val : ""} onChange={(e) => setAttr(f.key, e.target.value)} maxLength={120} />
                      )}
                    </Field>
                  );
                })}
              </div>
            </Card>
          ) : null}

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
            <CardHeader title={isBundle ? "Productos del combo" : "Stock y variantes"} description={isBundle ? undefined : "Dejá el stock vacío si no querés controlarlo."} />
            <div className="flex flex-col gap-4 p-5">
              {bundleOptions.length || isBundle ? (
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" className="h-5 w-5 accent-[var(--color-accion)]" checked={isBundle} onChange={(e) => setIsBundle(e.target.checked)} />
                  <span className="font-semibold">Es un combo (junta otros productos de la tienda)</span>
                </label>
              ) : null}
              {isBundle ? <BundleEditor options={bundleOptions} rows={bundleRows} onChange={setBundleRows} priceCents={priceCents} /> : null}
              <div hidden={isBundle} className="flex flex-col gap-4">
              <label className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-accion)]" checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} />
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
                    <button type="button" onClick={() => setOptions((p) => [...p, { name: p.length === 1 ? "Color" : "", values: [] }])} className={buttonClass("ghost", "sm", "self-start text-accion")}>
                      <Plus className="h-4 w-4" /> Agregar otra opción
                    </button>
                  ) : null}
                </div>
              ) : null}

              <div className="overflow-x-auto rounded-lg border border-borde">
                <table className="w-full min-w-[680px] text-[14.5px]">
                  <thead className="bg-superficie text-left text-[13px] text-texto-2">
                    <tr>
                      {activeOptions.length ? <th className="px-3 py-2 font-semibold">Variante</th> : null}
                      <th className="px-3 py-2 font-semibold">Stock</th>
                      {activeOptions.length ? <th className="px-3 py-2 font-semibold">Precio propio</th> : null}
                      <th className="px-3 py-2 font-semibold">Código (SKU)</th>
                      <th className="px-3 py-2 font-semibold">Código de barras</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borde">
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
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1.5">
                            <Input className="h-9 w-40 tabular" inputMode="numeric" value={r.barcode} onChange={(e) => updateRow(i, { barcode: e.target.value.trim() })} aria-label={`Código de barras${r.optionValues.length ? ` de ${r.optionValues.join(" / ")}` : ""}`} />
                            {r.barcode ? null : (
                              <button type="button" onClick={() => updateRow(i, { barcode: internalBarcode() })} className={buttonClass("ghost", "sm", "whitespace-nowrap text-accion")}>
                                Generar
                              </button>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Para el envío" description="Embalado, como lo mandarías. Te ayuda a calcular el costo en el correo. Si no lo sabés, dejalo vacío." />
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
              {SIZE_KEYS.map((k) => (
                <Field key={k} label={SIZE[k]} htmlFor={k}>
                  <Input id={k} inputMode="numeric" className="tabular" value={size[k]} onChange={(e) => setSize((s) => ({ ...s, [k]: e.target.value.replace(/\D/g, "").slice(0, 6) }))} />
                </Field>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader title="Visibilidad" />
            <div className="flex flex-col gap-3 p-5">
              <Check checked={published} onChange={setPublished} label="Mostrar en la tienda" hint="Si lo apagás, queda guardado pero nadie lo ve." />
              <Check checked={featured} onChange={setFeatured} label="Destacado en el inicio" />
              {vertical.ageGate || ageRestricted ? (
                <Check checked={ageRestricted} onChange={setAgeRestricted} label="Solo mayores de 18" hint="La tienda pide confirmar la edad antes de mostrarlo y de comprarlo." />
              ) : null}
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
              <Link href="/admin/categorias" className="mt-2 inline-block text-[13px] font-semibold text-accion hover:underline">
                Administrar categorías
              </Link>
            </div>
          </Card>
          {sizeCharts.length && !isBundle ? (
            <Card>
              <CardHeader title="Guía de talles" />
              <div className="p-5">
                <Select value={sizeChartId} onChange={(e) => setSizeChartId(e.target.value)} aria-label="Guía de talles">
                  <option value="">La de su categoría</option>
                  {sizeCharts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
                <Link href="/admin/talles" className="mt-2 inline-block text-[13px] font-semibold text-accion hover:underline">Administrar guías</Link>
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-borde bg-superficie lg:bottom-0 lg:left-[248px]">
        <div className="mx-auto flex max-w-[1120px] items-center justify-end gap-3 px-4 py-3 sm:px-8">
          <Link href="/admin/productos" className={buttonClass("ghost")}>
            Cancelar
          </Link>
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
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid h-7 w-7 place-items-center rounded-md bg-superficie/95 text-texto shadow-[var(--shadow-lift)] disabled:opacity-40">
      {children}
    </button>
  );
}

function Check({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-accion)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block font-semibold">{label}</span>
        {hint ? <span className="text-[13px] text-texto-2">{hint}</span> : null}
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
    <div className="rounded-lg border border-borde bg-superficie p-3">
      <div className="flex items-center gap-2">
        <Input className="h-9 max-w-44 font-semibold" placeholder="Nombre (ej: Talle)" value={option.name} onChange={(e) => onChange({ ...option, name: e.target.value })} aria-label="Nombre de la opción" />
        <button type="button" onClick={onRemove} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-texto-2 hover:bg-white hover:text-bad" aria-label="Quitar opción">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {option.values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md border border-borde bg-superficie px-2.5 py-1 text-[13.5px] font-medium">
            {v}
            <button type="button" aria-label={`Quitar ${v}`} onClick={() => onChange({ ...option, values: option.values.filter((x) => x !== v) })} className="text-texto-2 hover:text-bad">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
        <input
          className={cn("h-8 min-w-40 flex-1 rounded-lg bg-transparent px-1 text-[15px] outline-none placeholder:text-texto-2/80")}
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
