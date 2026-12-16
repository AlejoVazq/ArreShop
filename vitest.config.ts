import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts"),
    },
  },
  // JSX automático, como en Next (para las pruebas que dibujan pantallas).
  esbuild: { jsx: "automatic" },
  // Los tests de integración (tests/int) corren aparte con `npm run test:int`.
  test: { include: ["tests/**/*.test.{ts,tsx}"], exclude: ["tests/int/**", "node_modules/**"] },
});
