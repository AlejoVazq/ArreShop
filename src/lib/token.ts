import { randomBytes } from "node:crypto";

export function token(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}
