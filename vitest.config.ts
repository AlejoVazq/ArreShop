import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts"),
    },
  },
  // Los tests de integración (tests/int) corren aparte con `npm run test:int`.
  test: { include: ["tests/**/*.test.ts"], exclude: ["tests/int/**", "node_modules/**"] },
});
