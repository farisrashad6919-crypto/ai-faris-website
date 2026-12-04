import { randomBytes } from "node:crypto";

export function newId() {
  return randomBytes(9).toString("base64url");
}

/** 192 random bits. Long enough that guessing a link is not a realistic attack. */
export function newToken() {
  return randomBytes(24).toString("base64url");
}
