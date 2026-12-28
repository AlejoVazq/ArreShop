"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { parseChart } from "@/lib/domain/size-chart";
import type { ActionResult } from "@/components/ui/action-form";
import { str } from "@/lib/utils";

function done(slug: string) {
  revalidatePath("/admin/talles");
  revalidatePath(`/${slug}`, "layout");
}

export async function saveChartAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  let table: { columns?: unknown; rows?: unknown };
  try {
    table = JSON.parse(str(fd, "table") || "{}") as typeof table;
  } catch {
    return { error: "No pudimos leer la tabla" };
  }
  const r = parseChart({ name: str(fd, "name"), note: str(fd, "note"), columns: table?.columns, rows: table?.rows });
  if ("error" in r) return { error: r.error };
  const id = str(fd, "id");
  if (id && !(await db.sizeChart.findFirst({ where: { id, storeId: store.id }, select: { id: true } }))) return { error: "Esa guía ya no existe" };
  const cats = fd.getAll("categoryIds").filter((x): x is string => typeof x === "string");
  await db.$transaction(async (tx) => {
    const chart = id ? await tx.sizeChart.update({ where: { id }, data: r.value }) : await tx.sizeChart.create({ data: { storeId: store.id, ...r.value } });
    await tx.category.updateMany({ where: { storeId: store.id, sizeChartId: chart.id, id: { notIn: cats } }, data: { sizeChartId: null } });
    await tx.category.updateMany({ where: { storeId: store.id, id: { in: cats } }, data: { sizeChartId: chart.id } });
  });
  done(store.slug);
  return { ok: true, message: `Guía “${r.value.name}” guardada` };
}

export async function deleteChartAction(fd: FormData) {
  const { store } = await requireStore();
  await db.sizeChart.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  done(store.slug);
  redirect("/admin/talles");
}
