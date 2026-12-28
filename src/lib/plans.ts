import { db } from "./db";

/** Precios de ejemplo: editalos desde /superadmin/planes. */
export const DEFAULT_PLANS = [
  { code: "emprendedor", name: "Emprendedor", priceMonthly: 990000, maxProducts: 100, sortOrder: 1, highlighted: false,
    features: ["Hasta 100 productos", "Tienda online completa", "Cobro por transferencia y efectivo", "Retiro y envíos por zona", "0% de comisión por venta"] },
  { code: "comercio", name: "Comercio", priceMonthly: 1990000, maxProducts: 1000, sortOrder: 2, highlighted: true,
    features: ["Hasta 1.000 productos", "Todo lo de Emprendedor", "Mercado Pago y CVU por pedido", "Cupones de descuento", "Envíos por correo", "Puntos y link para invitar", "Recuperación de carritos abandonados", "Reseñas de productos"] },
  { code: "pro", name: "Pro", priceMonthly: 3490000, maxProducts: null, sortOrder: 3, highlighted: false,
    features: ["Productos ilimitados", "Todo lo de Comercio", "Dominio propio: te lo configuramos nosotros", "Soporte prioritario por WhatsApp"] },
];

export async function ensurePlans() {
  for (const p of DEFAULT_PLANS) {
    await db.plan.upsert({ where: { code: p.code }, update: {}, create: p });
  }
}

export const TRIAL_DAYS = 14;
