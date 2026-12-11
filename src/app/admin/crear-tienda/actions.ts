"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { isReservedSlug, slugify } from "@/lib/domain/slug";
import { createStoreFor } from "@/lib/store-setup";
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
  await createStoreFor({ ownerId: user.id, name, slug, category: optStr(fd, "category"), whatsapp: optStr(fd, "whatsapp"), withSamples: bool(fd, "samples") });
  redirect("/admin?bienvenida=1");
}
