import { notFound } from "next/navigation";
import { getPublicStore } from "@/lib/store-public";
import { loyaltyConfig } from "@/lib/domain/loyalty";
import { formatARS } from "@/lib/domain/money";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";
import { PointsLookup } from "./points-lookup";

export const metadata = { title: "Mis puntos" };

export default async function PointsPage({ params }: { params: Promise<{ store: string }> }) {
  const { store } = await params;
  const s = await getPublicStore(store);
  const cfg = loyaltyConfig(s?.loyalty);
  if (!s || s.status !== "ACTIVE" || !cfg.enabled) notFound();
  const per = cfg.earnPer100 === 1 ? "1 punto" : `${cfg.earnPer100} puntos`;
  return (
    <div className={cn(wrap, "max-w-2xl py-10 sm:py-14")}>
      <h1 className="text-[28px] font-bold tracking-[-0.02em] sm:text-[34px]">Mis puntos</h1>
      <ul className="mt-4 space-y-1.5 text-[15.5px] text-t-ink-2">
        <li>Sumás {per} por cada {formatARS(10000)} que pagás.</li>
        <li>Cada punto vale {formatARS(cfg.pointValueCents)} en tu próxima compra (desde {cfg.minRedeem} puntos, hasta el {cfg.maxRedeemPercent}% del total).</li>
        {cfg.expiryMonths ? <li>Los puntos vencen a los {cfg.expiryMonths} meses.</li> : null}
        {cfg.referralBonus > 0 ? <li>Invitá a alguien con tu link: tiene {cfg.referredDiscountPercent}% off en su primera compra y vos sumás {cfg.referralBonus} puntos.</li> : null}
      </ul>
      <div className="mt-8 rounded-[6px] border border-t-line p-5">
        <PointsLookup storeSlug={s.slug} />
      </div>
    </div>
  );
}
