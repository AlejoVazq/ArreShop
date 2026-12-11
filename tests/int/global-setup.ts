import { execSync } from "node:child_process";

/** Aplica las migraciones pendientes a la base de tests (no borra nada; resetDb vacía las tablas entre tests). */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://mitienda:mitienda@localhost:5433/mitienda_test";
  if (!/_test(\?|$)/.test(new URL(url).pathname + (new URL(url).search ? "?" : ""))) throw new Error(`TEST_DATABASE_URL tiene que apuntar a una base *_test (es ${url})`);
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
}
