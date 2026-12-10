"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { parseARS } from "@/lib/domain/money";
import type { ActionResult } from "@/components/ui/action-form";
import { str } from "@/lib/utils";

export async function createCouponAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
  const type = str(fd, "type") as "PERCENT" | "FIXED" | "FREE_SHIPPING";
  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return { error: "El código tiene que tener entre 3 y 20 letras o números, sin espacios" };
  if (!["PERCENT", "FIXED", "FREE_SHIPPING"].includes(type)) return { error: "Elegí el tipo de descuento" };
  let value = 0;
  if (type === "PERCENT") {
    value = parseInt(str(fd, "percent"), 10);
    if (!(value >= 1 && value <= 100)) return { error: "El porcentaje tiene que estar entre 1 y 100" };
  } else if (type === "FIXED") {
    value = parseARS(str(fd, "amount")) ?? 0;
    if (value <= 0) return { error: "Poné el monto del descuento" };
  }
  const minSubtotal = parseARS(str(fd, "min"));
  const maxUses = str(fd, "maxUses") ? parseInt(str(fd, "maxUses"), 10) : null;
  const exp = str(fd, "expires");
  if (await db.coupon.findUnique({ where: { storeId_code: { storeId: store.id, code } } })) return { error: "Ya tenés un cupón con ese código" };
  await db.coupon.create({
    data: {
      storeId: store.id, code, type, value, minSubtotal: minSubtotal && minSubtotal > 0 ? minSubtotal : null,
      maxUses: maxUses && maxUses > 0 ? maxUses : null, expiresAt: exp ? new Date(`${exp}T23:59:59-03:00`) : null,
    },
  });
  revalidatePath("/admin/cupones");
  return { ok: true, message: `Cupón ${code} creado` };
}

export async function toggleCouponAction(fd: FormData) {
  const { store } = await requireStore();
  const c = await db.coupon.findFirst({ where: { id: str(fd, "id"), storeId: store.id } });
  if (c) await db.coupon.update({ where: { id: c.id }, data: { active: !c.active } });
  revalidatePath("/admin/cupones");
}

export async function deleteCouponAction(fd: FormData) {
  const { store } = await requireStore();
  await db.coupon.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  revalidatePath("/admin/cupones");
}
