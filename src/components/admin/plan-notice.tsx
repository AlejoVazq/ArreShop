import Link from "next/link";
import { Lock } from "lucide-react";
import { featureMinPlanName, planAllows, type PlanFeature } from "@/lib/domain/plan-features";

type S = Parameters<typeof planAllows>[0];

/** Aviso cuando la función no está en el plan de la tienda. */
export function PlanNotice({ store, feature }: { store: S; feature: PlanFeature }) {
  if (planAllows(store, feature)) return null;
  return (
    <p className="mb-6 flex flex-wrap items-center gap-2 rounded-[4px] border border-filete bg-papel-2 px-4 py-3 text-[15px]">
      <Lock className="h-4 w-4 shrink-0" />
      <span>Esta función está disponible desde el plan <b>{featureMinPlanName(feature)}</b>.</span>
      <Link href="/admin/plan" className="font-semibold text-verde underline underline-offset-4">Ver planes</Link>
    </p>
  );
}

export const planError = (f: PlanFeature) => `Esta función está disponible desde el plan ${featureMinPlanName(f)}. Podés cambiar de plan en "Mi plan".`;
