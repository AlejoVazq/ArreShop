import { beforeEach, vi } from "vitest";
import { resetDb } from "./factory";

// Los emails no salen en tests: se silencian.
vi.spyOn(console, "log").mockImplementation(() => {});

beforeEach(async () => {
  await resetDb();
});
