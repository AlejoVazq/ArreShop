import "server-only";
import { abandonedCartsJob } from "./abandoned-carts";
import { expirePoints } from "../loyalty";
import { stockAlertsJob } from "./stock-alerts";
import { reviewRequestsJob } from "./review-requests";

export type Job = { name: string; run: (now: Date) => Promise<{ processed: number }> };

/** Tareas periódicas. Las dispara POST /api/cron/run (cada 10 minutos en producción). Cada una tiene que ser idempotente. */
export const JOBS: Job[] = [abandonedCartsJob, { name: "expire-points", run: expirePoints }, stockAlertsJob, reviewRequestsJob];

export type JobResult = { name: string; processed: number; error?: string };

/** Corre todos los jobs en serie; el error de uno no frena a los demás. */
export async function runJobs(now = new Date()): Promise<JobResult[]> {
  const out: JobResult[] = [];
  for (const j of JOBS) {
    try {
      out.push({ name: j.name, processed: (await j.run(now)).processed });
    } catch (e) {
      console.error(`[cron] ${j.name}`, e);
      out.push({ name: j.name, processed: 0, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return out;
}
