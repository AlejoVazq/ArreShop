// Clases compartidas de la tienda pública (sin "use client": las usan páginas del servidor).

/** Botón de acción de la tienda: relleno con --brand y su texto de contraste. */
export const brandBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[6px] px-6 text-[15.5px] font-bold transition-[filter,transform] hover:brightness-[1.08] active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-[var(--brand)] text-[var(--brand-contrast)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]";

/** Botón secundario: borde de tinta, sirve con cualquier marca. */
export const outlineBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border-[1.5px] border-t-ink px-6 text-[15.5px] font-bold text-t-ink transition-colors hover:bg-t-soft disabled:pointer-events-none disabled:opacity-40";

/** Contenedor de página de la tienda. */
export const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6";
