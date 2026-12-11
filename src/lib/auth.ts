import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { token } from "./token";

const COOKIE = "mt_session";
const DAYS = 30;

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 10);
}
export async function verifyPassword(p: string, h: string) {
  return bcrypt.compare(p, h);
}

export async function createSession(userId: string) {
  const t = token(32);
  const expiresAt = new Date(Date.now() + DAYS * 86400_000);
  await db.session.create({ data: { id: hash(t), userId, expiresAt } });
  (await cookies()).set(COOKIE, t, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await db.session.deleteMany({ where: { id: hash(t) } });
  c.delete(COOKIE);
}

export async function getUser() {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const s = await db.session.findUnique({ where: { id: hash(t) }, include: { user: true } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.user;
}

export async function requireUser() {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

/** Usuario + su tienda. Si no tiene tienda, lo manda al onboarding. */
export async function requireStore() {
  const user = await requireUser();
  const store = await db.store.findFirst({
    where: { ownerId: user.id },
    include: { subscription: { include: { plan: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (!store) redirect("/admin/crear-tienda");
  return { user, store };
}

export async function requireSuperadmin() {
  const user = await requireUser();
  if (user.role !== "SUPERADMIN") redirect("/admin");
  return user;
}
