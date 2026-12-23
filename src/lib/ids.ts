import { createHash, randomBytes, randomUUID } from "crypto";

export function id(prefix: string) {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

export function utcNow() {
  return new Date().toISOString();
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("hex");
}

export function apiKeyPlain() {
  return `vela_live_${randomBytes(24).toString("hex")}`;
}
