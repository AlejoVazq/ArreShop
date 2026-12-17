/** Desplazamiento suave, salvo que la persona haya pedido menos movimiento. Solo en el navegador. */
export const desplazar = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
