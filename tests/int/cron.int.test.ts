import { describe, it, expect, afterEach } from "vitest";
import { POST } from "@/app/api/cron/run/route";
import { JOBS } from "@/lib/jobs";

const req = (auth?: string) => new Request("http://localhost/api/cron/run", { method: "POST", headers: auth ? { authorization: auth } : {} });
const original = [...JOBS];

describe("cron interno", () => {
  afterEach(() => {
    JOBS.splice(0, JOBS.length, ...original);
    delete process.env.CRON_SECRET;
  });

  it("sin secreto configurado o sin header → 401", async () => {
    expect((await POST(req("Bearer algo"))).status).toBe(401);
    process.env.CRON_SECRET = "s3cret-de-prueba";
    expect((await POST(req())).status).toBe(401);
    expect((await POST(req("Bearer otro"))).status).toBe(401);
  });

  it("con secreto → 200 y la lista de jobs", async () => {
    process.env.CRON_SECRET = "s3cret-de-prueba";
    JOBS.splice(0, JOBS.length, { name: "uno", run: async () => ({ processed: 2 }) });
    const r = await POST(req("Bearer s3cret-de-prueba"));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual([{ name: "uno", processed: 2 }]);
  });

  it("un job que tira error no frena a los demás", async () => {
    process.env.CRON_SECRET = "s3cret-de-prueba";
    JOBS.splice(0, JOBS.length,
      { name: "falla", run: async () => { throw new Error("boom"); } },
      { name: "sigue", run: async () => ({ processed: 1 }) },
    );
    const body = await (await POST(req("Bearer s3cret-de-prueba"))).json();
    expect(body).toEqual([{ name: "falla", processed: 0, error: "boom" }, { name: "sigue", processed: 1 }]);
  });
});
