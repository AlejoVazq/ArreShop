"use client";
import { useState } from "react";
import { Field, Input, MoneyInput } from "@/components/ui";
import { cn } from "@/lib/utils";

const TYPES = [
  { v: "PERCENT", l: "Porcentaje" },
  { v: "FIXED", l: "Monto fijo" },
  { v: "FREE_SHIPPING", l: "Envío gratis" },
];

export function CouponTypeFields() {
  const [t, setT] = useState("PERCENT");
  return (
    <>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Tipo de descuento</legend>
        <div className="grid grid-cols-3 gap-1 rounded-[4px] bg-papel-2 p-1">
          {TYPES.map((x) => (
            <label key={x.v} className={cn("cursor-pointer rounded-[8px] px-2 py-2 text-center text-[13.5px] font-semibold transition-colors", t === x.v ? "bg-white shadow-sm" : "text-tinta-2 hover:text-tinta")}>
              <input type="radio" name="type" value={x.v} checked={t === x.v} onChange={() => setT(x.v)} className="sr-only" />
              {x.l}
            </label>
          ))}
        </div>
      </fieldset>
      {t === "PERCENT" ? (
        <Field label="Porcentaje" htmlFor="percent">
          <div className="relative">
            <Input id="percent" name="percent" inputMode="numeric" placeholder="10" className="pr-8" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-tinta-2">%</span>
          </div>
        </Field>
      ) : t === "FIXED" ? (
        <Field label="Monto a descontar" htmlFor="amount">
          <MoneyInput id="amount" name="amount" placeholder="0" />
        </Field>
      ) : null}
    </>
  );
}
