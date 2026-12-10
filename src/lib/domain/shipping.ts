export interface ShippingConfig {
  pickupEnabled: boolean;
  pickupAddress: string | null;
  freeShippingFrom: number | null;
  carrierEnabled: boolean;
  carrierName: string | null;
  carrierFlatRate: number | null;
  carrierDays: string | null;
}
export interface ZoneLike { id: string; name: string; price: number; eta: string | null; active: boolean }
export interface ShippingOption {
  id: string; // pickup | zone:<id> | carrier
  type: "PICKUP" | "ZONE" | "CARRIER";
  label: string;
  detail: string | null;
  price: number;
  needsAddress: boolean;
}

export function quoteShipping(cfg: ShippingConfig, zones: ZoneLike[], subtotal: number): ShippingOption[] {
  const free = cfg.freeShippingFrom !== null && cfg.freeShippingFrom > 0 && subtotal >= cfg.freeShippingFrom;
  const out: ShippingOption[] = [];
  if (cfg.pickupEnabled)
    out.push({ id: "pickup", type: "PICKUP", label: "Retiro en el local", detail: cfg.pickupAddress, price: 0, needsAddress: false });
  for (const z of zones.filter((z) => z.active))
    out.push({ id: `zone:${z.id}`, type: "ZONE", label: `Envío a ${z.name}`, detail: z.eta, price: free ? 0 : z.price, needsAddress: true });
  if (cfg.carrierEnabled && cfg.carrierFlatRate !== null)
    out.push({ id: "carrier", type: "CARRIER", label: `Envío por ${cfg.carrierName || "correo"}`, detail: cfg.carrierDays, price: free ? 0 : cfg.carrierFlatRate, needsAddress: true });
  return out;
}
