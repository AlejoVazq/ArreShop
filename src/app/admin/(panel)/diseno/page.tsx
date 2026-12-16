import { ExternalLink } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { PageHeader, buttonClass } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { saveDesignAction } from "../settings-actions";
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
    </>
  );
}
