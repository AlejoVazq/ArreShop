"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { HOME_BLOCKS, type HomeBlock } from "@/lib/domain/home-blocks";
import { cn } from "@/lib/utils";

/** Orden de la portada: flechas para mover y una casilla para mostrar u ocultar. */
export function Bloques({ initial }: { initial: HomeBlock[] }) {
  const [list, setList] = useState(initial);
  const [aviso, setAviso] = useState("");
  const mover = (i: number, d: 1 | -1) => {
    const l = [...list];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    setList(l);
    setAviso(`${HOME_BLOCKS[l[i + d].id]}: lugar ${i + d + 1} de ${l.length}`);
  };
  const flecha = "grid h-11 w-11 place-items-center rounded-lg hover:bg-relleno disabled:opacity-25";
  return (
    <>
      <input type="hidden" name="blocks" value={JSON.stringify(list)} />
      <p className="sr-only" aria-live="polite">{aviso}</p>
      <ol className="divide-y divide-borde">
        {list.map((b, i) => (
          <li key={b.id} className="flex items-center gap-2 px-4 py-1.5 sm:px-5">
            <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 text-[16px]">
              <input type="checkbox" checked={b.on} onChange={(e) => setList(list.map((x) => (x.id === b.id ? { ...x, on: e.target.checked } : x)))} className="h-5 w-5 accent-[var(--color-accion)]" />
              <span className={cn(b.on ? "font-semibold" : "text-texto-2 line-through")}>{HOME_BLOCKS[b.id]}</span>
            </label>
            <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${HOME_BLOCKS[b.id]}`} className={flecha}><ArrowUp className="h-5 w-5" /></button>
            <button type="button" onClick={() => mover(i, 1)} disabled={i === list.length - 1} aria-label={`Bajar ${HOME_BLOCKS[b.id]}`} className={flecha}><ArrowDown className="h-5 w-5" /></button>
          </li>
        ))}
      </ol>
    </>
  );
}
