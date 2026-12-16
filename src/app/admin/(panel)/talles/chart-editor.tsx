"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, Input, buttonClass } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { CheckList } from "@/components/admin/check-list";
import type { SizeRow } from "@/lib/domain/size-chart";
import { saveChartAction } from "./actions";

type Initial = { id: string; name: string; note: string; columns: string[]; rows: SizeRow[]; categoryIds: string[] };
const START = { columns: ["Ancho", "Largo"], rows: ["S", "M", "L", "XL"].map((size) => ({ size, values: ["", ""] })) };

/** Tabla editable: una columna por medida y una fila por talle. Viaja como JSON y la valida el servidor. */
export function ChartEditor({ initial, categories }: { initial: Initial | null; categories: { id: string; name: string }[] }) {
  const [columns, setColumns] = useState(initial?.columns ?? START.columns);
  const [rows, setRows] = useState<SizeRow[]>(initial?.rows ?? START.rows);
  const addColumn = () => { setColumns((c) => [...c, ""]); setRows((r) => r.map((x) => ({ ...x, values: [...x.values, ""] }))); };
  const removeColumn = (i: number) => { setColumns((c) => c.filter((_, j) => j !== i)); setRows((r) => r.map((x) => ({ ...x, values: x.values.filter((_, j) => j !== i) }))); };
  const setCell = (r: number, c: number, v: string) => setRows((p) => p.map((x, i) => (i === r ? { ...x, values: x.values.map((y, j) => (j === c ? v : y)) } : x)));
  const remove = "grid h-9 w-9 shrink-0 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad disabled:opacity-30";

  return (
    <ActionForm action={saveChartAction} className="flex flex-col gap-5 p-5">
      <input type="hidden" name="id" value={initial?.id ?? ""} />
      <input type="hidden" name="table" value={JSON.stringify({ columns, rows })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor="name"><Input id="name" name="name" defaultValue={initial?.name} required maxLength={60} placeholder="Ej: Remera oversize" /></Field>
        <Field label="Aclaración (opcional)" htmlFor="note"><Input id="note" name="note" defaultValue={initial?.note ?? "Medidas de la prenda apoyada, en centímetros."} maxLength={200} /></Field>
      </div>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-x-2 border-spacing-y-1.5 text-[14.5px]">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-semibold text-tinta-2">Talle</th>
              {columns.map((c, i) => (
                <th key={i}>
                  <span className="flex items-center">
                    <Input value={c} onChange={(e) => setColumns((p) => p.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Medida ${i + 1}`} placeholder="Medida" maxLength={30} className="h-10 w-28 font-semibold" />
                    <button type="button" onClick={() => removeColumn(i)} disabled={columns.length === 1} aria-label={`Quitar la medida ${c || i + 1}`} className={remove}><X className="h-4 w-4" /></button>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><Input value={r.size} onChange={(e) => setRows((p) => p.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)))} aria-label={`Talle ${i + 1}`} maxLength={12} className="h-10 w-20 font-semibold" /></td>
                {columns.map((c, j) => (
                  <td key={j}><Input value={r.values[j] ?? ""} onChange={(e) => setCell(i, j, e.target.value)} inputMode="decimal" aria-label={`${c || "Medida"} del talle ${r.size || i + 1}`} maxLength={12} className="h-10 w-28 tabular" /></td>
                ))}
                <td><button type="button" onClick={() => setRows((p) => p.filter((_, j) => j !== i))} disabled={rows.length === 1} aria-label={`Quitar el talle ${r.size || i + 1}`} className={remove}><X className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRows((p) => [...p, { size: "", values: columns.map(() => "") }])} disabled={rows.length >= 25} className={buttonClass("ghost", "sm", "text-verde")}><Plus className="h-4 w-4" /> Agregar talle</button>
        <button type="button" onClick={addColumn} disabled={columns.length >= 6} className={buttonClass("ghost", "sm", "text-verde")}><Plus className="h-4 w-4" /> Agregar medida</button>
      </div>
      <CheckList name="categoryIds" label="Categorías que la usan" items={categories} initial={initial?.categoryIds} empty="Todavía no tenés categorías." />
      <p className="-mt-3 text-[13px] text-tinta-2">Para un producto con medidas distintas, elegí su guía desde el producto.</p>
      <div><SubmitButton>Guardar guía</SubmitButton></div>
    </ActionForm>
  );
}
