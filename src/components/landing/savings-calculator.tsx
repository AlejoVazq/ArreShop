"use client";
import { useId, useState } from "react";
import { formatARS } from "@/lib/domain/money";
import { BRAND } from "@/lib/brand";
import { Cuentakilometros } from "./cuentakilometros";

/**
 * Comparación honesta: ventas por mes × comisión de otra plataforma + su abono,
 * contra nuestro abono. Los parámetros de la otra plataforma son editables porque varían por plan.
 * Los cobros de Mercado Pago u otros procesadores se pagan igual en las dos, así que no entran.
 */
export function SavingsCalculator({ ourMonthly }: { ourMonthly: number }) {
  const id = useId();
  const [sales, setSales] = useState(1500000); // pesos
  const [pct, setPct] = useState(2);
  const [theirFee, setTheirFee] = useState(0); // pesos
  const commission = Math.round(sales * pct); // centavos: pesos × pct / 100 × 100
  const theirs = commission + theirFee * 100;
  const diff = theirs - ourMonthly;

  const num = "h-12 w-full rounded-lg border border-borde-fuerte bg-white px-3 text-[17px] font-semibold tabular outline-none focus:border-accion";
  return (
    <div className="grid overflow-hidden rounded-[16px] bg-superficie md:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <label htmlFor={`${id}-s`} className="block">
          <span className="text-[15px] font-semibold">¿Cuánto vendés online por mes?</span>
          <span className="mt-2 flex items-center gap-2">
            <span className="text-[17px] font-semibold text-texto-2">$</span>
            <input id={`${id}-s`} type="number" inputMode="numeric" min={0} step={10000} value={sales} onChange={(e) => setSales(Math.max(0, Number(e.target.value) || 0))} className={num} />
          </span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label htmlFor={`${id}-p`} className="block">
            <span className="text-[14px] font-semibold">Comisión por venta de la otra plataforma</span>
            <span className="mt-2 flex items-center gap-2">
              <input id={`${id}-p`} type="number" inputMode="decimal" min={0} max={20} step={0.5} value={pct} onChange={(e) => setPct(Math.min(20, Math.max(0, Number(e.target.value) || 0)))} className={num} />
              <span className="text-[17px] font-semibold text-texto-2">%</span>
            </span>
          </label>
          <label htmlFor={`${id}-f`} className="block">
            <span className="text-[14px] font-semibold">Su abono mensual (si tiene)</span>
            <span className="mt-2 flex items-center gap-2">
              <span className="text-[17px] font-semibold text-texto-2">$</span>
              <input id={`${id}-f`} type="number" inputMode="numeric" min={0} step={1000} value={theirFee} onChange={(e) => setTheirFee(Math.max(0, Number(e.target.value) || 0))} className={num} />
            </span>
          </label>
        </div>
        <p className="text-[13.5px] leading-relaxed text-texto-2">
          Lo que cobra Mercado Pago u otro medio de pago es igual en cualquier plataforma, así que no lo sumamos. Por transferencia no hay ningún cargo.
        </p>
      </div>
      <dl className="tabular flex flex-col justify-center gap-3 bg-senal p-6 text-texto text-[16px] sm:p-8" aria-live="polite">
        <div className="flex justify-between gap-4"><dt className="text-texto">Con comisión pagás por mes</dt><dd className="font-semibold">{formatARS(theirs)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-texto">Con {BRAND.name} (plan más chico)</dt><dd className="font-semibold">{formatARS(ourMonthly)}</dd></div>
        <div className="mt-2 pt-4">
          <dt className="text-[15px] font-semibold">{diff >= 0 ? "Te ahorrás por mes" : "Con tus números, hoy te conviene la otra"}</dt>
          <dd className={diff >= 0 ? "mt-2 font-display text-[clamp(3rem,6vw,4.5rem)] italic leading-none" : "mt-2 font-display text-[32px] italic leading-none"}><Cuentakilometros valor={formatARS(Math.abs(diff))} /></dd>
          {diff >= 0 ? <dd className="mt-1 text-[14px]">{formatARS(diff * 12)} al año</dd> : <dd className="mt-1 text-[14px]">Cuando vendas más, la cuenta se da vuelta: nuestro abono no sube con tus ventas.</dd>}
        </div>
      </dl>
    </div>
  );
}
