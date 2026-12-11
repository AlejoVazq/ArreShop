import Link from "next/link";
import type { Subscription, Plan } from "@prisma/client";

export function TrialBanner({ sub }: { sub: (Subscription & { plan: Plan }) | null }) {
  if (!sub) return null;
  const now = Date.now();
  if (sub.status === "TRIAL" && sub.trialEndsAt) {
    const days = Math.max(0, Math.ceil((sub.trialEndsAt.getTime() - now) / 86400_000));
    return (
      <div className="border-b border-filete bg-zona px-4 py-2 text-center text-[14px] font-medium text-tinta sm:px-8">
        {days > 0 ? `Te quedan ${days} ${days === 1 ? "día" : "días"} de prueba gratis.` : "Terminó tu prueba gratis."}{" "}
        <Link href="/admin/plan" className="font-bold underline">
          Ver planes
        </Link>
      </div>
    );
  }
  if (sub.status === "PAST_DUE")
    return (
      <div className="bg-warn-soft px-4 py-2 text-center text-[14px] font-semibold text-warn">
        Tu abono está vencido. <Link href="/admin/plan" className="underline">Regularizalo acá</Link> para que tu tienda siga online.
      </div>
    );
  return null;
}
