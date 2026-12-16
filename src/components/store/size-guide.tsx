"use client";
import { useCallback, useState } from "react";
import { Ruler } from "lucide-react";
import { isSizeOption, normalizeValue } from "@/lib/domain/colors";
import type { SizeChartData } from "@/lib/domain/size-chart";
import { cn } from "@/lib/utils";
import { useChoice } from "./choice";
import { Drawer } from "./drawer";

const trigger = "inline-flex h-11 items-center gap-1.5 text-[14px] font-semibold underline underline-offset-4";

/** "Guía de talles" al lado del selector. `inline` la despliega en el lugar (dentro de otra hoja no se abre una segunda). */
export function SizeGuide({ chart, open, onToggle }: { chart: SizeChartData; open?: boolean; onToggle?: () => void }) {
  const [mine, setMine] = useState(false);
  const close = useCallback(() => setMine(false), []);
  if (onToggle)
    return <button type="button" onClick={onToggle} aria-expanded={open} className={trigger}><Ruler className="h-4 w-4" strokeWidth={1.75} /> Guía de talles</button>;
  return (
    <>
      <button type="button" onClick={() => setMine(true)} className={trigger}><Ruler className="h-4 w-4" strokeWidth={1.75} /> Guía de talles</button>
      <Drawer open={mine} onClose={close} side="sheet" title="Guía de talles">
        <div className="p-5"><SizeTable chart={chart} /></div>
      </Drawer>
    </>
  );
}

/** Tabla de medidas con el talle elegido marcado. */
export function SizeTable({ chart }: { chart: SizeChartData }) {
  const { options, sel } = useChoice();
  const i = options.findIndex((o) => isSizeOption(o.name));
  const mine = i >= 0 && sel[i] ? normalizeValue(sel[i]) : null;
  return (
    <>
      <p className="text-[16px] font-bold">{chart.name}</p>
      {chart.note ? <p className="mt-1 max-w-[52ch] text-[14.5px] leading-relaxed text-t-ink-2">{chart.note}</p> : null}
      <div className="mt-4 overflow-x-auto">
        <table className="tabular w-full border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-t-ink text-left text-[13.5px]">
              <th scope="col" className="py-2 pr-3 font-bold">Talle</th>
              {chart.columns.map((c) => <th key={c} scope="col" className="px-3 py-2 text-right font-semibold text-t-ink-2 last:pr-2">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map((r) => {
              const on = normalizeValue(r.size) === mine;
              return (
                <tr key={r.size} className={cn("border-b border-t-line", on && "bg-t-ink text-white")}>
                  <th scope="row" className="py-2.5 pl-2 pr-3 text-left font-bold">{r.size}{on ? <span className="ml-2 text-[13px] font-normal">tu talle</span> : null}</th>
                  {r.values.map((v, j) => <td key={j} className="px-3 py-2.5 text-right last:pr-2">{v}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
