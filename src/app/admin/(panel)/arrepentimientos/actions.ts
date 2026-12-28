"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { str } from "@/lib/utils";

export async function resolveWithdrawalAction(fd: FormData) {
  const { store } = await requireStore();
  await db.withdrawal.updateMany({ where: { id: str(fd, "id"), storeId: store.id, resolvedAt: null }, data: { resolvedAt: new Date() } });
  revalidatePath("/admin/arrepentimientos");
  revalidatePath("/admin");
}
