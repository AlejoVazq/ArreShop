"use client";
import { useState } from "react";
import { Input } from "@/components/ui";
import { normalizeValue } from "@/lib/domain/colors";

/** Lista para tildar varias cosas, con buscador si es larga. Lo tildado viaja siempre, aunque el buscador lo esconda. */
export function CheckList({ name, label, items, initial = [], empty }: { name: string; label: string; items: { id: string; name: string }[]; initial?: string[]; empty: string }) {
  const [on, setOn] = useState(() => new Set(initial));
  const [q, setQ] = useState("");
  const find = normalizeValue(q);
  const shown = find ? items.filter((i) => normalizeValue(i.name).includes(find)) : items;
  const valid = [...on].filter((id) => items.some((i) => i.id === id));
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-semibold">{label}{valid.length ? <span className="tabular font-normal text-tinta-2"> · {valid.length} {valid.length === 1 ? "elegido" : "elegidos"}</span> : null}</legend>
      {valid.map((id) => <input key={id} type="hidden" name={name} value={id} />)}
      {items.length > 8 ? <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder="Buscar" aria-label={`Buscar en ${label.toLowerCase()}`} className="mb-2 h-10" /> : null}
      {items.length ? (
        <ul className="max-h-60 divide-y divide-filete overflow-y-auto overscroll-contain rounded-[4px] border border-filete bg-white">
          {shown.map((i) => (
            <li key={i.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 text-[14.5px] hover:bg-papel-2">
                <input
                  type="checkbox" checked={on.has(i.id)} className="h-5 w-5 shrink-0 accent-[var(--color-verde)]"
                  onChange={(e) => setOn((p) => { const n = new Set(p); if (e.target.checked) n.add(i.id); else n.delete(i.id); return n; })}
                />
                <span className="min-w-0 break-words">{i.name}</span>
              </label>
            </li>
          ))}
          {shown.length ? null : <li className="px-3 py-3 text-[14px] text-tinta-2">Nada coincide con “{q}”.</li>}
        </ul>
      ) : <p className="text-[14px] text-tinta-2">{empty}</p>}
    </fieldset>
  );
}
