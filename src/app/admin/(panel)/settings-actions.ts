"use server";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { homeBlocks } from "@/lib/domain/home-blocks";
import { requireStore } from "@/lib/auth";
import { postalCode } from "@/lib/domain/provinces";
import { parseARS } from "@/lib/domain/money";
import { isReservedSlug, slugify } from "@/lib/domain/slug";
import { saveUpload } from "@/lib/upload";
import { asStoreStyle } from "@/lib/store-style";
import { cvuAvailableFor } from "@/lib/payments/cvu";
import { encryptSecret } from "@/lib/crypto";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, optStr, str } from "@/lib/utils";

const ok = (message = "Cambios guardados"): ActionResult => ({ ok: true, message });

function done(slug: string) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/${slug}`, "layout");
}

async function maybeUpload(fd: FormData, key: string, folder: string): Promise<string | null | undefined | { error: string }> {
  if (bool(fd, `${key}Remove`)) return null;
  const f = fd.get(key);
  if (!(f instanceof File) || f.size === 0) return undefined;
  const r = await saveUpload(f, folder);
  return "error" in r ? r : r.url;
}

export async function saveDesignAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const color = str(fd, "primaryColor");
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "El color no es válido" };
  const font = str(fd, "fontStyle");
  const logo = await maybeUpload(fd, "logo", store.id);
  const banner = await maybeUpload(fd, "banner", store.id);
  const bannerMobile = await maybeUpload(fd, "bannerMobile", store.id);
  if (logo && typeof logo === "object") return logo;
  if (banner && typeof banner === "object") return banner;
  if (bannerMobile && typeof bannerMobile === "object") return bannerMobile;
  await db.store.update({
    where: { id: store.id },
    data: {
      primaryColor: color,
      fontStyle: asStoreStyle(font),
      announcement: optStr(fd, "announcement"),
      adultOnly: bool(fd, "adultOnly"),
      bannerTitle: optStr(fd, "bannerTitle"),
      bannerText: optStr(fd, "bannerText"),
      ...(logo !== undefined ? { logoUrl: logo as string | null } : {}),
      ...(banner !== undefined ? { bannerUrl: banner as string | null } : {}),
      ...(bannerMobile !== undefined ? { bannerMobileUrl: bannerMobile as string | null } : {}),
    },
  });
  done(store.slug);
  return ok("Diseño guardado. Mirá cómo quedó en tu tienda.");
}

export async function saveHomeBlocksAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  let sent: unknown;
  try { sent = JSON.parse(str(fd, "blocks")); } catch { return { error: "No pudimos leer el orden. Recargá la página y probá de nuevo." }; }
  const blocks = homeBlocks(sent, asStoreStyle(store.fontStyle));
  if (!blocks.some((b) => b.on)) return { error: "Dejá al menos un bloque a la vista" };
  await db.store.update({ where: { id: store.id }, data: { homeBlocks: blocks as unknown as Prisma.InputJsonValue } });
  done(store.slug);
  return ok("Listo, tu portada quedó con ese orden.");
}

export async function savePaymentsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const transferEnabled = bool(fd, "transferEnabled");
  const alias = optStr(fd, "transferAlias"), cbu = optStr(fd, "transferCbu")?.replace(/\D/g, "") || null;
  if (transferEnabled && !alias && !cbu) return { error: "Para cobrar por transferencia cargá tu alias o tu CBU/CVU" };
  if (cbu && cbu.length !== 22) return { error: "El CBU/CVU tiene que tener 22 números" };
  const disc = parseInt(str(fd, "transferDiscount") || "0", 10);
  const mpEnabled = bool(fd, "mpEnabled");
  // El token nunca vuelve al navegador: vacío = conservar el guardado.
  const newMpToken = optStr(fd, "mpAccessToken");
  const mpAccessToken = newMpToken ? encryptSecret(newMpToken) : store.mpAccessToken;
  if (mpEnabled && !mpAccessToken) return { error: "Para activar Mercado Pago pegá tu Access Token" };
  const cash = bool(fd, "cashEnabled"), cvu = bool(fd, "cvuEnabled");
  if (cvu && !cvuAvailableFor(store))
    return { error: "El CVU por pedido todavía no está disponible: la plataforma tiene que conectar un proveedor de CVU." };
  if (!transferEnabled && !cash && !mpEnabled && !cvu) return { error: "Dejá activo al menos un medio de pago" };
  await db.store.update({
    where: { id: store.id },
    data: {
      transferEnabled, transferAlias: alias, transferCbu: cbu, transferHolder: optStr(fd, "transferHolder"), transferBank: optStr(fd, "transferBank"),
      installments: [2, 3, 6, 9, 12].includes(Number(str(fd, "installments"))) ? Number(str(fd, "installments")) : 0,
      transferDiscount: Math.min(50, Math.max(0, isNaN(disc) ? 0 : disc)),
      cashEnabled: cash, cvuEnabled: cvu, mpEnabled, mpAccessToken, mpPublicKey: optStr(fd, "mpPublicKey"),
    },
  });
  done(store.slug);
  return ok();
}

export async function saveShippingAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const pickupEnabled = bool(fd, "pickupEnabled");
  if (pickupEnabled && !optStr(fd, "pickupAddress")) return { error: "Poné la dirección donde retiran los pedidos" };
  const carrierEnabled = bool(fd, "carrierEnabled");
  const flat = parseARS(str(fd, "carrierFlatRate"));
  if (carrierEnabled && flat === null) return { error: "Poné el costo del envío por correo" };
  const free = parseARS(str(fd, "freeShippingFrom"));
  const origin = postalCode(str(fd, "originPostalCode"));
  if (str(fd, "originPostalCode") && !origin) return { error: "Revisá el código postal: son 4 números" };
  const weight = Math.round(Number(str(fd, "defaultWeightGrams")));
  if (!(weight >= 1 && weight <= 100_000)) return { error: "El peso por defecto va en gramos, por ejemplo 500" };
  await db.store.update({
    where: { id: store.id },
    data: {
      pickupEnabled, pickupAddress: optStr(fd, "pickupAddress"), pickupHours: optStr(fd, "pickupHours"),
      freeShippingFrom: free && free > 0 ? free : null,
      carrierEnabled, carrierName: optStr(fd, "carrierName"), carrierFlatRate: flat, carrierDays: optStr(fd, "carrierDays"), originPostalCode: origin, defaultWeightGrams: weight,
    },
  });
  done(store.slug);
  return ok();
}

export async function addZoneAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const name = str(fd, "name");
  const price = parseARS(str(fd, "price"));
  if (!name) return { error: "Poné el nombre de la zona (barrio, ciudad…)" };
  if (price === null) return { error: "Poné el costo de envío de la zona (0 si es gratis)" };
  const count = await db.shippingZone.count({ where: { storeId: store.id } });
  await db.shippingZone.create({ data: { storeId: store.id, name, price, eta: optStr(fd, "eta"), sortOrder: count } });
  done(store.slug);
  return ok(`Zona "${name}" agregada`);
}

export async function deleteZoneAction(fd: FormData) {
  const { store } = await requireStore();
  await db.shippingZone.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  done(store.slug);
}

export async function savePageAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const id = optStr(fd, "id");
  const title = str(fd, "title"), content = str(fd, "content");
  if (!title) return { error: "La página necesita un título" };
  const slug = slugify(title) || "pagina";
  const clash = await db.storePage.findFirst({ where: { storeId: store.id, slug, NOT: id ? { id } : undefined } });
  if (clash) return { error: "Ya tenés una página con ese título" };
  if (id) await db.storePage.updateMany({ where: { id, storeId: store.id }, data: { title, slug, content, published: bool(fd, "published") } });
  else await db.storePage.create({ data: { storeId: store.id, title, slug, content, published: true } });
  done(store.slug);
  return ok(id ? "Página guardada" : "Página creada");
}

export async function deletePageAction(fd: FormData) {
  const { store } = await requireStore();
  await db.storePage.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  done(store.slug);
}

export async function saveStoreInfoAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Poné el nombre de tu tienda" };
  const slug = slugify(str(fd, "slug"));
  if (slug !== store.slug) {
    if (slug.length < 3) return { error: "La dirección tiene que tener al menos 3 letras" };
    if (isReservedSlug(slug) || (process.env.DEMO_STORE_SLUGS ?? "la-esquina").split(",").map((x) => x.trim()).includes(slug)) return { error: "Esa dirección está reservada" };
    if (await db.store.findUnique({ where: { slug } })) return { error: "Esa dirección ya está en uso" };
  }
  await db.store.update({
    where: { id: store.id },
    data: {
      name, slug, description: optStr(fd, "description"), email: optStr(fd, "email"), phone: optStr(fd, "phone"),
      whatsapp: optStr(fd, "whatsapp"), instagram: optStr(fd, "instagram")?.replace(/^@/, "") ?? null, facebook: optStr(fd, "facebook"),
      address: optStr(fd, "address"), city: optStr(fd, "city"),
    },
  });
  done(slug);
  revalidatePath(`/${store.slug}`, "layout");
  return ok();
}

/** Oculta la lista de puesta en marcha del inicio del panel. */
export async function dismissOnboardingAction(): Promise<void> {
  const { store } = await requireStore();
  await db.store.update({ where: { id: store.id }, data: { onboardingDone: true } });
  revalidatePath("/admin");
}
