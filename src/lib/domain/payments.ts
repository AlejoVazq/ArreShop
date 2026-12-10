export interface PayState { total: number; amountReceived: number; paymentStatus: string }
export type Reconcile = { action: "approve" | "partial" | "ignore"; amountReceived: number };

/** Concilia una acreditación de CVU con un pedido. Idempotencia por id de acreditación se maneja en DB. */
export function reconcileCvuPayment(order: PayState, credited: number): Reconcile {
  if (order.paymentStatus === "APPROVED") return { action: "ignore", amountReceived: order.amountReceived };
  const amountReceived = order.amountReceived + Math.max(0, credited);
  return { action: amountReceived >= order.total ? "approve" : "partial", amountReceived };
}

/** Suma 1..99 centavos determinísticos para que cada transferencia sea fácil de identificar. */
export function uniqueTransferAmount(total: number, seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return total + (h % 99) + 1;
}
