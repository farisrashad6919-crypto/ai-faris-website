import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "ielts_admin";
const SESSION_DAYS = 7;
const DEV_SECRET = "dev-only-admin-session-secret";

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") throw new Error("ADMIN_SESSION_SECRET is not set.");
  return DEV_SECRET;
}

const sign = (value: string) => createHmac("sha256", sessionSecret()).update(value).digest("base64url");

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

const digest = (value: string) => createHash("sha256").update(value).digest();

export function passwordMatches(candidate: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(digest(candidate), digest(expected));
}

export function makeSessionValue(now = Date.now()) {
  const expires = String(now + SESSION_DAYS * 86_400_000);
  return `${expires}.${sign(expires)}`;
}

export function sessionValueIsValid(value: string | undefined, now = Date.now()) {
  if (!value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < now) return false;
  const expected = sign(expires);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin() {
  if (!isAdminConfigured()) return false;
  const jar = await cookies();
  return sessionValueIsValid(jar.get(ADMIN_COOKIE)?.value);
}

/** For pages. Sends a signed-out visitor to the login page. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/ielts/admin/login");
}

/** For server actions. Throws so no change happens without a valid session. */
export async function assertAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}

export async function setAdminCookie() {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, makeSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/ielts",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function clearAdminCookie() {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: "/ielts" });
}

// Best-effort brute-force brake. Per server process, so it resets on restart.
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 8;

export async function loginAllowed() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) return { ip, ok: true };
  return { ip, ok: entry.count < MAX_ATTEMPTS };
}

export function recordLoginFailure(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) attempts.set(ip, { count: 1, first: now });
  else entry.count += 1;
}

export function clearLoginFailures(ip: string) {
  attempts.delete(ip);
}
