"use client";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { isColorOption } from "@/lib/domain/colors";
import { findVariant, initialSelection, missingOption, type Selection } from "@/lib/domain/variant-select";

export type ChoiceOption = { name: string; values: string[] };
export type ChoiceVariant = { id: string; title: string; optionValues: string[]; price: number; stock: number | null };
type Choice = {
  options: ChoiceOption[]; variants: ChoiceVariant[]; sel: Selection;
  pick: (optIdx: number, value: string) => void;
  /** null hasta que estén elegidas todas las opciones (o si esa combinación no existe). */
  variant: ChoiceVariant | null;
  missing: string | null;
  color: string | null;
};

const Ctx = createContext<Choice | null>(null);

/** Variante elegida de un producto, compartida por la galería (salta a la foto del color), los botones y el aviso de reposición. */
export function ChoiceProvider({ options, variants, children }: { options: ChoiceOption[]; variants: ChoiceVariant[]; children: ReactNode }) {
  const [sel, setSel] = useState<Selection>(() => initialSelection(options, variants));
  const value = useMemo<Choice>(() => {
    const colorIdx = options.findIndex((o) => isColorOption(o.name));
    return {
      options, variants, sel,
      pick: (i, v) => setSel((p) => p.map((x, j) => (j === i ? v : x))),
      variant: findVariant(options, variants, sel),
      missing: missingOption(options, sel),
      color: colorIdx >= 0 ? sel[colorIdx] : null,
    };
  }, [options, variants, sel]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChoice(): Choice {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChoice fuera de ChoiceProvider");
  return c;
}
