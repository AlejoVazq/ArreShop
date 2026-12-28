import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync } from "node:crypto";
import { appSecretProblem } from "./domain/guards";

/** Clave solo para desarrollo/tests: en producción APP_SECRET es obligatoria (ver appSecretProblem). */
const DEV_SECRET = "mitienda-solo-desarrollo-no-usar-en-produccion";
const cache = new Map<string, Buffer>();

function key(): Buffer {
  const problem = appSecretProblem({ nodeEnv: process.env.NODE_ENV, secret: process.env.APP_SECRET });
  if (problem) throw new Error(problem);
  const secret = process.env.APP_SECRET || DEV_SECRET;
  let k = cache.get(secret);
  if (!k) cache.set(secret, (k = scryptSync(secret, "mitienda", 32)));
  return k;
}

/** Cifra con AES-256-GCM. Formato: v1:<iv>:<tag>:<datos>, todo en base64. */
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), data.toString("base64")].join(":");
}

export function decryptSecret(enc: string): string {
  const parts = enc.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") throw new Error("secreto inválido");
  try {
    const [, iv, tag, data] = parts;
    const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  } catch {
    throw new Error("secreto inválido");
  }
}

/** Lee un valor que puede estar cifrado (v1:...) o ser un dato viejo guardado en texto plano. */
export function readMaybeEncrypted(v: string | null | undefined): string | null {
  if (!v) return null;
  return v.startsWith("v1:") ? decryptSecret(v) : v;
}

/** Como readMaybeEncrypted, pero nunca tira: si no se puede leer, deja registro y devuelve null. */
export function safeReadSecret(v: string | null | undefined, context: string): string | null {
  try {
    return readMaybeEncrypted(v);
  } catch (e) {
    console.error(`[secret] no se pudo leer la credencial (${context})`, e instanceof Error ? e.message : e);
    return null;
  }
}

/** HMAC-SHA256 con la clave derivada de APP_SECRET (tokens firmados, hashes de códigos). */
export function hmac(data: string): string {
  return createHmac("sha256", key()).update(data).digest("base64url");
}
