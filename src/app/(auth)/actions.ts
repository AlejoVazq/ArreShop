"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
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
  const tienda = str(fd, "tienda").slice(0, 80);
  redirect(tienda ? `/admin/crear-tienda?tienda=${encodeURIComponent(tienda)}` : "/admin/crear-tienda");
}

export async function loginAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) return { error: "Email o contraseña incorrectos" };
  await createSession(user.id);
  redirect(user.role === "SUPERADMIN" ? "/superadmin" : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
