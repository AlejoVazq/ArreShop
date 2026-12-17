export type Step = { status: "PACKED" | "SHIPPED" | "DELIVERED"; label: string; done: string };

/** Lo que sigue para un pedido ya pagado. null: no hay nada que hacer con un toque. */
export function nextStep(o: { status: string; shippingType: string }): Step | null {
  const pickup = o.shippingType === "PICKUP";
  if (o.status === "PAID") return { status: "PACKED", label: pickup ? "Listo para retirar" : "Ya lo preparé", done: pickup ? "Listo para retirar" : "Preparado" };
  if (o.status === "PACKED") return pickup ? { status: "DELIVERED", label: "Ya lo retiró", done: "Entregado" } : { status: "SHIPPED", label: "Ya lo mandé", done: "En camino" };
  if (o.status === "SHIPPED") return { status: "DELIVERED", label: "Ya lo recibió", done: "Entregado" };
  return null;
}
