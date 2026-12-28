import { Download } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, PageHeader, buttonClass } from "@/components/ui";
import { ImportForm } from "./import-form";

export const metadata = { title: "Planilla de Excel" };

export default async function SheetPage() {
  const { store } = await requireStore();
  const count = await db.product.count({ where: { storeId: store.id } });
  return (
    <>
      <PageHeader title="Planilla de Excel" description="Cargá o editá muchos productos juntos desde Excel o Google Sheets." />
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader title={count ? "Bajar tus productos" : "Empezar con un ejemplo"} />
          <div className="flex flex-col gap-4 p-5">
            <p className="max-w-[62ch] text-texto-2">
              {count ? "Bajá la planilla, cambiá lo que quieras en Excel, guardala como CSV y subila acá abajo. No borres la columna ID: así sabemos qué producto es cada uno." : "Bajá el ejemplo, reemplazá los productos por los tuyos, guardalo como CSV y subilo acá abajo."}
              {" "}Las fotos se agregan después, desde cada producto.
            </p>
            <div className="flex flex-wrap gap-3">
              {count ? <a href="/admin/exportar/productos" download className={buttonClass("primary", "lg")}><Download className="h-5 w-5" /> Bajar mis productos</a> : null}
              <a href="/admin/exportar/ejemplo" download className={buttonClass(count ? "secondary" : "primary", "lg")}><Download className="h-5 w-5" /> Bajar un ejemplo</a>
            </div>
          </div>
        </Card>
        <ImportForm />
      </div>
    </>
  );
}
