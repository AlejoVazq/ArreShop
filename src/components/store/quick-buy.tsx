"use client";
import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { quickProductAction, type QuickProduct } from "@/app/[store]/quick-actions";
import { ProductThumb } from "@/components/product-thumb";
import { imageForColor } from "@/lib/domain/colors";
import { cn } from "@/lib/utils";
import { useCart } from "./cart";
import { ChoiceProvider, useChoice } from "./choice";
import { Drawer } from "./drawer";
import { ProductBuy } from "./product-buy";

/** "+" de las tarjetas con talle, color u otra opción: abre una hoja para elegir sin salir del listado. */
export function QuickBuy({ storeSlug, slug, name, className }: { storeSlug: string; slug: string; name: string; className?: string }) {
  const [data, setData] = useState<QuickProduct | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const { setDrawerOpen } = useCart();
  const close = useCallback(() => setOpen(false), []);
  const href = `/${storeSlug}/productos/${slug}`;

  function show() {
    start(async () => {
      // Se pide cada vez que se abre: el stock puede haber cambiado. Si falla, queda la ficha de siempre.
      const r = await quickProductAction(storeSlug, slug).catch(() => null);
      if (!r) return router.push(href);
      setData(r);
      setOpen(true);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        disabled={pending}
        aria-haspopup="dialog"
        aria-label={`Elegir opciones de ${name}`}
        className={cn(
          "grid h-11 w-11 place-items-center rounded-full bg-white text-t-ink shadow-[0_6px_18px_-6px_rgb(0_0_0/0.45)] transition-[transform,background-color,color] duration-200 hover:bg-[var(--brand)] hover:text-[var(--brand-contrast)] active:scale-95",
          className, pending && "opacity-100",
        )}
      >
        {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" strokeWidth={2.5} />}
      </button>
      <Drawer open={open && !!data} onClose={close} side="sheet" title="Elegí el tuyo">
        {data ? (
          <ChoiceProvider options={data.options} variants={data.variants}>
            <div className="px-5 pt-5">
              <QuickHead product={data.product} href={href} onLeave={close} />
              <ProductBuy storeSlug={storeSlug} product={data.product} extras={data.extras} quick onAdded={() => { setOpen(false); setDrawerOpen(true); }} />
            </div>
          </ChoiceProvider>
        ) : null}
      </Drawer>
    </>
  );
}

function QuickHead({ product, href, onLeave }: { product: QuickProduct["product"]; href: string; onLeave: () => void }) {
  const { color } = useChoice();
  return (
    <div className="flex gap-4">
      <div className="w-24 shrink-0 sm:w-32"><ProductThumb url={imageForColor(product.images, color)} name={product.name} rounded="rounded-[4px]" /></div>
      <div className="min-w-0">
        <p className="break-words text-[18px] font-bold leading-snug">{product.name}</p>
        <Link href={href} onClick={onLeave} className="inline-flex h-11 items-center text-[14.5px] underline underline-offset-4">Ver todos los detalles</Link>
      </div>
    </div>
  );
}
