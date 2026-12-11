export interface PayState { total: number; amountReceived: number; paymentStatus: string }
export type Reconcile = { action: "approve" | "partial" | "ignore"; amountReceived: number };

/** Concilia una acreditación de CVU con un pedido. Idempotencia por id de acreditación se maneja en DB. */
export function reconcileCvuPayment(order: PayState, credited: number): Reconcile {
  if (order.paymentStatus === "APPROVED") return { action: "ignore", amountReceived: order.amountReceived };
  const amountReceived = order.amountReceived + Math.max(0, credited);
  return { action: amountReceived >= order.total ? "approve" : "partial", amountReceived };
}

/** Alfabeto sin caracteres que se confunden al copiarlos a mano (0/O, 1/I/L). */
const ALFABETO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/**
 * Código de transferencia de un pedido: 8 caracteres al azar (31^8 ≈ 850 mil millones de combinaciones),
 * en dos grupos, p. ej. "K7QM-4XPA". El cliente lo pone en el concepto o motivo de la transferencia y el
 * comercio la identifica por ese código; el monto queda exacto, sin centavos agregados.
 * Es corto a propósito: un UUID entero no entra en el campo de concepto de muchos bancos y billeteras.
 */
export function transferRef(bytes: Uint8Array = crypto.getRandomValues(new Uint8Array(8))): string {
  const c = Array.from(bytes.slice(0, 8), (b) => ALFABETO[b % ALFABETO.length]).join("");
  return `${c.slice(0, 4)}-${c.slice(4)}`;
}
