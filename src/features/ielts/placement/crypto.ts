import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

import type { EngineState } from "./engine";

/**
 * The quiz keeps no server session. The engine state travels in the browser as an encrypted, tamper-proof token
 * (AES-256-GCM). The browser can neither read which answers were right nor change them.
 */

const DEV_SECRET = "dev-only-placement-secret-do-not-use-in-production";

function key() {
  const secret = process.env.PLACEMENT_STATE_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("PLACEMENT_STATE_SECRET is not set.");
    }
    return createHash("sha256").update(DEV_SECRET).digest();
  }
  return createHash("sha256").update(`placement:${secret}`).digest();
}

export type SealedState = { state: EngineState; servedAt: number };

export function sealState(payload: SealedState): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function openState(token: string): SealedState | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const body = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
    const parsed = JSON.parse(body.toString("utf8")) as SealedState;
    if (!parsed?.state?.runs || typeof parsed.servedAt !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}
