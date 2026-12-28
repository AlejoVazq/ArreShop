import { Sidebar } from "@/components/admin/sidebar";
import { requireStore } from "@/lib/auth";
import { contrastText } from "@/lib/color";
import { db } from "@/lib/db";
import { getVertical } from "@/lib/verticals";
import { Avisos } from "@/components/ui/avisos";
import { TrialBanner } from "@/components/admin/trial-banner";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, store } = await requireStore();
  const pending = await db.order.count({ where: { storeId: store.id, status: { in: ["PENDING", "PAID"] } } });
  const sizes = !!getVertical(store.vertical).sizeCharts || (await db.sizeChart.count({ where: { storeId: store.id } })) > 0;
  return (
    <div className="panel min-h-dvh bg-fondo text-texto lg:flex" style={{ "--brand": store.primaryColor, "--brand-contrast": contrastText(store.primaryColor) } as React.CSSProperties}>
      <Sidebar storeName={store.name} storeSlug={store.slug} pendingOrders={pending} userName={user.name} sizes={sizes} />
      <div className="min-w-0 flex-1">
        <TrialBanner sub={store.subscription} />
        <main className="mx-auto w-full max-w-[1120px] px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:pb-12"><Avisos>{children}</Avisos></main>
      </div>
    </div>
  );
}
