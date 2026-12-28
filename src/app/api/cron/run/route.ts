import { timingSafeEqual } from "node:crypto";
import { runJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Disparador de tareas periódicas: Authorization: Bearer $CRON_SECRET. */
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "No autorizado" }, { status: 401 });
  return Response.json(await runJobs());
}
