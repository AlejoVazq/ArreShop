import { clsx, type ClassValue } from "clsx";
import { randomBytes } from "node:crypto";

export function cn(...c: ClassValue[]) {
  return clsx(c);
}

export function token(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

export function appUrl(path = ""): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "") + path;
}

export function storeUrl(slug: string, path = ""): string {
  return `/${slug}${path}`;
}

export function waLink(phone: string | null | undefined, text: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function formatDate(d: Date): string {
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", year: "numeric" }).format(d);
}
export function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export function str(fd: FormData, k: string): string {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}
export function optStr(fd: FormData, k: string): string | null {
  const v = str(fd, k);
  return v === "" ? null : v;
}
export function bool(fd: FormData, k: string): boolean {
  const v = fd.get(k);
  return v === "on" || v === "true" || v === "1";
}
