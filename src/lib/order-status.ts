import type { Tone } from "@/components/ui";

export const ORDER_STATUS: Record<string, { label: string; tone: Tone; customer: string }> = {
  PENDING: { label: "Esperando pago", tone: "warn", customer: "Esperando tu pago" },
  PAID: { label: "Pagado · por preparar", tone: "ink", customer: "Pago recibido, lo estamos preparando" },
  PACKED: { label: "Listo para entregar", tone: "kraft", customer: "Tu pedido está listo" },
  SHIPPED: { label: "Enviado", tone: "neutral", customer: "Tu pedido está en camino" },
  DELIVERED: { label: "Entregado", tone: "ok", customer: "Entregado" },
  CANCELED: { label: "Cancelado", tone: "bad", customer: "Pedido cancelado" },
};

export const PAYMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "Pago pendiente", tone: "warn" },
  APPROVED: { label: "Pagado", tone: "ok" },
  REJECTED: { label: "Rechazado", tone: "bad" },
  REFUNDED: { label: "Devuelto", tone: "neutral" },
};

export const PAYMENT_METHOD: Record<string, string> = {
  TRANSFER: "Transferencia",
  CVU: "Transferencia (CVU del pedido)",
  CASH: "Efectivo",
  MERCADOPAGO: "Mercado Pago",
  CARD: "Tarjeta o QR",
};
