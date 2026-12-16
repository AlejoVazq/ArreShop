"use client";
import { useState } from "react";
import { Field, Input, MoneyInput } from "@/components/ui";
import { cn } from "@/lib/utils";

const TYPES = [
  { v: "N_FOR_M", l: "Llevá 2, pagá 1" },
  { v: "N_FOR_PRICE", l: "Llevá 3 por $X" },
];

export function PromoTypeFields() {
  const [t, setT] = useState("N_FOR_M");
  return (
    <>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Tipo de promo</legend>
        <div className="grid grid-cols-2 gap-1 rounded-[4px] bg-papel-2 p-1">
          {TYPES.map((x) => (
            <label key={x.v} className={cn("flex min-h-11 cursor-pointer items-center justify-center rounded-[4px] px-2 text-center text-[14px] font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-verde", t === x.v ? "bg-white shadow-sm" : "text-tinta-2 hover:text-tinta")}>
              <input type="radio" name="type" value={x.v} checked={t === x.v} onChange={() => setT(x.v)} className="sr-only" />
              {x.l}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Se llevan" htmlFor="buyQty"><Input key={t} id="buyQty" name="buyQty" type="number" min={2} max={10} required defaultValue={t === "N_FOR_M" ? 2 : 3} /></Field>
        {t === "N_FOR_M" ? (
          <Field label="Pagan" htmlFor="payQty"><Input id="payQty" name="payQty" type="number" min={1} max={9} required defaultValue={1} /></Field>
        ) : (
          <Field label="Precio por todo" htmlFor="packPrice"><MoneyInput id="packPrice" name="packPrice" required placeholder="0" /></Field>
        )}
      </div>
      {t === "N_FOR_M" ? <p className="-mt-2 text-[13px] text-tinta-2">Si los precios son distintos, salen gratis los más baratos.</p> : null}
    </>
  );
}
