"use server";
import { armadoQuery, leerArmado } from "@/lib/domain/armado";
import { listVerticals } from "@/lib/verticals";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
import { createResetLink, resetPassword } from "@/lib/password-reset";
import { emailConfigured, sendEmail } from "@/lib/email";
import { BRAND } from "@/lib/brand";
import { str } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().min(2, "Ingresá tu nombre"),
  email: z.string().email("El email no parece válido"),
  password: z.string().min(8, "La contraseña tiene que tener al menos 8 caracteres"),
});

export async function registerAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({ name: str(fd, "name"), email: str(fd, "email").toLowerCase(), password: str(fd, "password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { error: "Ya hay una cuenta con ese email. ¿Querés ingresar?" };
  const user = await db.user.create({
    data: { name: parsed.data.name, email: parsed.data.email, passwordHash: await hashPassword(parsed.data.password) },
  });
  await createSession(user.id);
  const armado = leerArmado({ tienda: str(fd, "tienda"), rubro: str(fd, "rubro"), color: str(fd, "color") }, listVerticals().map((v) => v.id));
  redirect(`/admin/crear-tienda${armadoQuery(armado)}`);
}

export async function loginAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) return { error: "Email o contraseña incorrectos" };
  await createSession(user.id);
  redirect(user.role === "SUPERADMIN" ? "/superadmin" : "/admin");
}

/** Siempre responde lo mismo: no revela si el email tiene cuenta. */
export async function requestResetAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email").toLowerCase();
  if (!z.string().email().safeParse(email).success) return { error: "El email no parece válido" };
  if (!emailConfigured()) return { error: "Por ahora no podemos mandarte el enlace por mail. Escribinos y te lo pasamos." };
  const user = await db.user.findUnique({ where: { email } });
  const link = user ? await createResetLink(user.id, { limited: true }) : null;
  if (user && link)
    await sendEmail(user.email, `${BRAND.name}: elegí una contraseña nueva`, `Hola ${user.name}!\n\nEntrá acá para elegir una contraseña nueva. El enlace sirve una sola vez y vence en una hora:\n${link}\n\nSi no lo pediste vos, ignorá este mail: tu contraseña sigue igual.`);
  return { ok: true, message: "Si ese email tiene una cuenta, en unos minutos te llega un enlace. Mirá también en spam." };
}

export async function resetPasswordAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const password = str(fd, "password");
  if (password.length < 8) return { error: "La contraseña tiene que tener al menos 8 caracteres" };
  const r = await resetPassword(str(fd, "token"), password);
  if (!r) return { error: "Este enlace ya se usó o venció. Pedí uno nuevo." };
  await createSession(r.userId);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
