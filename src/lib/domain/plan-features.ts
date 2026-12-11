export type PlanFeature = "loyalty" | "cartRecovery" | "reviews";

/** Plan mínimo de cada función (por el orden de los planes: 1 Emprendedor, 2 Comercio, 3 Pro). */
const MIN: Record<PlanFeature, { sortOrder: number; name: string }> = {
  loyalty: { sortOrder: 2, name: "Comercio" },
  cartRecovery: { sortOrder: 2, name: "Comercio" },
  reviews: { sortOrder: 2, name: "Comercio" },
};

type StoreForPlan = { isDemo?: boolean; subscription?: { status: string; plan: { code: string; sortOrder: number } } | null };

/** Si la tienda puede usar la función: demos y prueba gratis, todo; si no, según el plan contratado. */
export function planAllows(store: StoreForPlan, feature: PlanFeature): boolean {
  if (store.isDemo) return true;
  const sub = store.subscription;
  if (!sub || sub.status === "CANCELED") return false;
  if (sub.status === "TRIAL") return true;
  return sub.plan.sortOrder >= MIN[feature].sortOrder;
}

export const featureMinPlanName = (f: PlanFeature) => MIN[f].name;
