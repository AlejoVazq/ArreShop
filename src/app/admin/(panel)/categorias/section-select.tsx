"use client";
import { setCategorySectionAction } from "./actions";

/** Selector de sección de una categoría: se guarda al elegir. */
export function SectionSelect({ categoryId, value, sections }: { categoryId: string; value: string | null; sections: { id: string; name: string }[] }) {
  return (
    <form action={setCategorySectionAction}>
      <input type="hidden" name="id" value={categoryId} />
      <select
        name="sectionId"
        defaultValue={value ?? ""}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        aria-label="Sección"
        className="h-9 max-w-36 rounded-[4px] border border-filete bg-white px-2 text-[13px] font-semibold text-tinta-2 hover:border-filete-fuerte"
      >
        <option value="">Sin sección</option>
        {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </form>
  );
}
