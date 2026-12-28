import { ExternalLink } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { Card, CardHeader, PageHeader, buttonClass } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { homeBlocks } from "@/lib/domain/home-blocks";
import { asStoreStyle } from "@/lib/store-style";
import { Bloques } from "./bloques";
import { saveDesignAction, saveHomeBlocksAction } from "../settings-actions";
import { DesignFields } from "./design-fields";

export const metadata = { title: "Diseño" };

export default async function DesignPage() {
  const { store } = await requireStore();
  return (
    <>
      <PageHeader
        title="Diseño de tu tienda"
        description="Elegí colores, tipografía e imágenes. Los cambios se ven al instante en la vista previa."
        actions={
          <a href={`/${store.slug}`} target="_blank" className={buttonClass("secondary")}>
            <ExternalLink className="h-4 w-4" /> Ver tienda
          </a>
        }
      />
      <ActionForm action={saveDesignAction}>
        <DesignFields
          name={store.name}
          color={store.primaryColor}
          font={store.fontStyle}
          logoUrl={store.logoUrl}
          bannerUrl={store.bannerUrl}
          bannerMobileUrl={store.bannerMobileUrl}
          announcement={store.announcement}
          bannerTitle={store.bannerTitle}
          bannerText={store.bannerText}
          adultOnly={store.adultOnly}
        />
        <div className="mt-6 flex justify-end">
          <SubmitButton size="lg">Guardar diseño</SubmitButton>
        </div>
      </ActionForm>
      <ActionForm action={saveHomeBlocksAction} className="mt-10">
        <Card>
          <CardHeader title="El orden de tu portada" description="Subí lo que más te importa y destildá lo que no querés mostrar. Lo que está vacío no aparece." />
          <Bloques key={store.fontStyle} initial={homeBlocks(store.homeBlocks, asStoreStyle(store.fontStyle))} />
          <div className="flex justify-end border-t border-borde p-4 sm:px-5"><SubmitButton>Guardar el orden</SubmitButton></div>
        </Card>
      </ActionForm>
    </>
  );
}
