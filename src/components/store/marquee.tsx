/** Barra de anuncios en movimiento (estilo Urbana). Se lee una sola vez con lector de pantalla y queda quieta con movimiento reducido. */
export function Marquee({ text }: { text: string }) {
  return (
    <div className="cinta overflow-hidden bg-[var(--promo)] py-2.5 text-[13.5px] font-bold text-[var(--promo-contrast)]">
      <div className="cinta-pista flex w-max min-w-[200%] justify-around">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} aria-hidden={i > 0} className="shrink-0 px-6">{text}</span>
        ))}
      </div>
    </div>
  );
}
