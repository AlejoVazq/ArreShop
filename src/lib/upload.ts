import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { token } from "./token";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
const MAX = 8 * 1024 * 1024;

export async function saveUpload(file: File, folder: string): Promise<{ url: string } | { error: string }> {
  const ext = TYPES[file.type];
  if (!ext) return { error: "Formato no soportado. Usá JPG, PNG o WEBP." };
  if (file.size > MAX) return { error: "La imagen pesa más de 8 MB." };
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
  const dir = path.join(UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${token(12)}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${safeFolder}/${name}` };
}
