/** Simular acreditaciones de CVU solo en desarrollo o en tiendas de demostración. Nunca con un proveedor real. */
export function canSimulateCvu(o: { nodeEnv: string | undefined; demoSlugs: string | undefined; storeSlug: string; isDemo: boolean; providerSimulated: boolean }): boolean {
  if (!o.providerSimulated) return false;
  if (o.nodeEnv !== "production" || o.isDemo) return true;
  const demos = (o.demoSlugs ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return demos.includes(o.storeSlug);
}

const EXAMPLE_PASSWORDS = new Set(["admin1234", "cambiar-esto", "password", "12345678"]);

/** Devuelve un mensaje si la contraseña del superadmin no es segura para producción. */
export function superadminPasswordProblem(o: { nodeEnv: string | undefined; password: string | undefined }): string | null {
  if (o.nodeEnv !== "production") return null;
  const p = o.password ?? "";
  if (p.length < 12 || EXAMPLE_PASSWORDS.has(p))
    return "Definí SUPERADMIN_PASSWORD en .env con al menos 12 caracteres (no uses la de ejemplo).";
  return null;
}

/** Devuelve un mensaje si APP_SECRET (clave de cifrado de credenciales) no sirve para producción. */
export function appSecretProblem(o: { nodeEnv: string | undefined; secret: string | undefined }): string | null {
  if (o.nodeEnv !== "production") return null;
  if (!o.secret) return "Definí APP_SECRET en .env (32 caracteres o más, por ejemplo: openssl rand -base64 48).";
  if (o.secret.length < 32) return "APP_SECRET tiene que tener al menos 32 caracteres.";
  return null;
}

/** Elige una clave propia del objeto (ignora toString, constructor, etc.). */
export function pickKey<T extends object>(obj: T, key: string | undefined, fallback: keyof T & string): keyof T & string {
  return key && Object.hasOwn(obj, key) ? (key as keyof T & string) : fallback;
}
