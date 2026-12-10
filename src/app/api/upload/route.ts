import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveUpload } from "@/lib/upload";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const store = await db.store.findFirst({ where: { ownerId: user.id } });
  if (!store) return NextResponse.json({ error: "Sin tienda" }, { status: 400 });
  const fd = await req.formData();
  const files = fd.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return NextResponse.json({ error: "No llegó ninguna imagen" }, { status: 400 });
  const urls: string[] = [];
  for (const f of files) {
    const r = await saveUpload(f, store.id);
    if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
    urls.push(r.url);
  }
  return NextResponse.json({ urls });
}
