/**
 * Barra de anuncios en movimiento (estilo Urbana): negra, con los separadores en el color de la marca.
 * Se lee una sola vez con lector de pantalla y queda quieta con movimiento reducido.
 */
export function Marquee({ text }: { text: string }) {
  const parts = text.split("•").map((t) => t.trim()).filter(Boolean);
  const line = (
    <>
      {parts.map((t, i) => (
        <span key={i} className="inline-flex items-center gap-5">
          {i ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--promo)]" /> : null}
          {t}
        </span>
      ))}
    </>
  );
  return (
    <div className="cinta overflow-hidden bg-t-ink py-2.5 text-[13px] font-semibold tracking-[0.01em] text-white">
      <div className="cinta-pista flex w-max min-w-[200%] justify-around">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} aria-hidden={i > 0} className="inline-flex shrink-0 items-center gap-5 px-6">{line}</span>
        ))}
      </div>
    </div>
  );
}
