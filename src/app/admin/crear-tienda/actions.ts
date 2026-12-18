"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { isReservedSlug, slugify } from "@/lib/domain/slug";
import { createStoreFor } from "@/lib/store-setup";
import { saveUpload } from "@/lib/upload";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, optStr, str } from "@/lib/utils";

export async function createStoreAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const user = await requireUser();
  if (await db.store.findFirst({ where: { ownerId: user.id } })) redirect("/admin");
  const name = str(fd, "name");
  const slug = slugify(str(fd, "slug") || name);
  if (name.length < 2) return { error: "Poné el nombre de tu tienda" };
  if (slug.length < 3) return { error: "La dirección tiene que tener al menos 3 letras" };
  if (isReservedSlug(slug) || (process.env.DEMO_STORE_SLUGS ?? "la-esquina").split(",").map((x) => x.trim()).includes(slug)) return { error: "Esa dirección está reservada, probá con otra" };
  if (await db.store.findUnique({ where: { slug } })) return { error: `La dirección "${slug}" ya está en uso, probá con otra` };
  let logoUrl: string | null = null;
  const logo = fd.get("logo");
  if (logo instanceof File && logo.size > 0) {
    const up = await saveUpload(logo, "logos");
    if ("error" in up) return { error: `Logo: ${up.error}` };
    logoUrl = up.url;
  }
  await createStoreFor({
    ownerId: user.id, name, slug, vertical: optStr(fd, "vertical"), whatsapp: optStr(fd, "whatsapp"), withSamples: bool(fd, "samples"),
    primaryColor: optStr(fd, "primaryColor"), fontStyle: optStr(fd, "fontStyle"), logoUrl,
  });
  redirect("/admin?bienvenida=1");
}
