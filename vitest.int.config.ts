import { defineConfig } from "vitest/config";
import path from "node:path";

const TEST_DB = process.env.TEST_DATABASE_URL ?? "postgresql://mitienda:mitienda@localhost:5433/mitienda_test";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts"),
    },
  },
  test: {
    include: ["tests/int/**/*.int.test.ts"],
    fileParallelism: false,
    env: { DATABASE_URL: TEST_DB, NODE_ENV: "test", SMTP_HOST: "" },
    globalSetup: ["tests/int/global-setup.ts"],
    setupFiles: ["tests/int/setup.ts"],
    testTimeout: 20000,
    hookTimeout: 60000,
  },
});
