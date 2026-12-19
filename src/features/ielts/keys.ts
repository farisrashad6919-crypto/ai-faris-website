/*
 * The portal only ever uses a publishable key. New projects issue keys like
 * `sb_publishable_...`; older ones issue an "anon" JWT. A service-role key must
 * never reach the browser, so it is refused here rather than trusted by name.
 */
export function isPublishableKey(key: string | undefined | null): boolean {
  if (!key) return false;
  if (key.startsWith("sb_publishable_")) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(decode(parts[1])) as { role?: string };
    return payload.role === "anon";
  } catch {
    return false;
  }
}

function decode(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  if (typeof atob === "function") return atob(normalized);
  return Buffer.from(normalized, "base64").toString("utf8");
}
