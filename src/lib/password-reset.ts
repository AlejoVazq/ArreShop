import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";
import { hashPassword } from "./auth";
import { token } from "./token";
import { appUrl } from "./utils";

const HOUR = 3600_000;
const MAX_PER_HOUR = 3;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Crea un enlace de un solo uso (1 hora). Devuelve null si ya se pidieron demasiados. */
export async function createResetLink(userId: string, o: { limited: boolean }): Promise<string | null> {
  if (o.limited && (await db.passwordReset.count({ where: { userId, createdAt: { gt: new Date(Date.now() - HOUR) } } })) >= MAX_PER_HOUR) return null;
  const t = token(32);
  await db.passwordReset.create({ data: { id: hash(t), userId, expiresAt: new Date(Date.now() + HOUR) } });
  return appUrl(`/recuperar/${t}`);
}

export async function resetIsValid(t: string): Promise<boolean> {
  const r = await db.passwordReset.findUnique({ where: { id: hash(t) } });
  return !!r && !r.usedAt && r.expiresAt > new Date();
}

/** Cambia la contraseña y cierra todas las sesiones abiertas. El enlace se gasta aunque lleguen dos envíos juntos. */
export async function resetPassword(t: string, password: string): Promise<{ userId: string } | null> {
  const id = hash(t);
  const passwordHash = await hashPassword(password);
  return db.$transaction(async (tx) => {
    const used = await tx.passwordReset.updateMany({ where: { id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
    if (used.count !== 1) return null;
    const { userId } = await tx.passwordReset.findUniqueOrThrow({ where: { id } });
    await tx.user.update({ where: { id: userId }, data: { passwordHash } });
    await tx.session.deleteMany({ where: { userId } });
    // Los demás enlaces pendientes dejan de servir.
    await tx.passwordReset.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } });
    return { userId };
  });
}
