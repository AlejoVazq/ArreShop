"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, requireSuperadmin } from "@/lib/auth";
import { createDemoStore, deleteDemoStore, demoOwnerForImpersonation, resetDemoStore } from "@/lib/demos";
import { isReservedSlug, slugify } from "@/lib/domain/slug";
import { getVertical } from "@/lib/verticals";
import { saveUpload } from "@/lib/upload";
import type { ActionResult } from "@/components/ui/action-form";
import { optStr, str } from "@/lib/utils";

export async function createDemoAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireSuperadmin();
  const name = str(fd, "name");
  const slug = slugify(str(fd, "slug") || name);
  if (name.length < 2) return { error: "Poné el nombre de la tienda" };
  if (slug.length < 3) return { error: "La dirección tiene que tener al menos 3 letras" };
  if (isReservedSlug(slug)) return { error: "Esa dirección está reservada" };
  if (await db.store.findUnique({ where: { slug } })) return { error: `La dirección "${slug}" ya está en uso` };
  const vertical = getVertical(str(fd, "vertical")).id;
  const color = str(fd, "primaryColor");
  let logoUrl: string | null = null;
  const logo = fd.get("logo");
  if (logo instanceof File && logo.size > 0) {
    const up = await saveUpload(logo, "logos");
    if ("error" in up) return { error: `Logo: ${up.error}` };
    logoUrl = up.url;
  }
  try {
    await createDemoStore({
      name, slug, vertical, primaryColor: /^#[0-9a-f]{6}$/i.test(color) ? color : undefined, logoUrl,
      whatsapp: optStr(fd, "whatsapp"), address: optStr(fd, "address"), city: optStr(fd, "city"), note: optStr(fd, "note"),
    });
  } catch (e) {
    console.error("createDemoStore", e);
    return { error: "No pudimos crear la demo. Probá con otra dirección web." };
  }
  revalidatePath("/superadmin/demos");
  return { ok: true, message: `Demo "${name}" lista en /${slug}` };
}

export async function resetDemoAction(fd: FormData) {
  const sa = await requireSuperadmin();
  const id = str(fd, "id");
  await resetDemoStore(id);
  await db.auditLog.create({ data: { actorId: sa.id, action: "demo.reset", storeId: id } });
  revalidatePath("/superadmin/demos");
}

export async function deleteDemoAction(fd: FormData) {
  const sa = await requireSuperadmin();
  const id = str(fd, "id");
  await deleteDemoStore(id);
  await db.auditLog.create({ data: { actorId: sa.id, action: "demo.delete", storeId: id } });
  revalidatePath("/superadmin/demos");
}

/** Abre el panel del dueño demo. La sesión del superadmin se reemplaza: para volver, salir y entrar de nuevo. */
export async function impersonateDemoAction(fd: FormData) {
  const sa = await requireSuperadmin();
  const ownerId = await demoOwnerForImpersonation(sa.id, str(fd, "id"));
  await createSession(ownerId);
  redirect("/admin");
}
