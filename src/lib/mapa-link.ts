/** Link que abre el mapa encuadrado en un local (para compartir). */
export const linkDelLocal = (id: string, origen: string) => `${origen.replace(/\/$/, "")}/mapa?local=${encodeURIComponent(id)}`;
