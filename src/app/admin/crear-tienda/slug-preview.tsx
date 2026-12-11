"use client";
import { useState } from "react";
import { Field, Input } from "@/components/ui";

function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

export function SlugPreview() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const shown = touched ? slug : slugify(name);
  return (
    <>
      <Field label="Nombre de tu tienda" htmlFor="name">
        <Input id="name" name="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Almacén Don Pepe" />
      </Field>
      <Field label="Dirección de tu tienda" htmlFor="slug" hint="Es el link que vas a compartir con tus clientes.">
        <div className="flex items-center overflow-hidden rounded-[4px] border border-filete-fuerte bg-white focus-within:border-verde focus-within:ring-4 focus-within:ring-verde/10">
          <span className="whitespace-nowrap border-r border-filete bg-papel-2 px-3 py-2.5 text-[15px] text-tinta-2">tudominio.com/</span>
          <input
            id="slug"
            name="slug"
            className="h-11 w-full min-w-0 bg-transparent px-3 outline-none"
            value={shown}
            onChange={(e) => {
              setTouched(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="almacen-don-pepe"
          />
        </div>
      </Field>
    </>
  );
}
