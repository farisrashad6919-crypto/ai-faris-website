import { describe, expect, it } from "vitest";

import { isPublishableKey } from "./keys";

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const jwt = (role: string) => `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ role, iss: "supabase" })}.signature`;

describe("publishable keys", () => {
  it("accepts the current publishable key format", () => {
    expect(isPublishableKey("sb_publishable_abcdefghij")).toBe(true);
  });

  it("accepts an anon key from an older project", () => {
    expect(isPublishableKey(jwt("anon"))).toBe(true);
  });

  it("refuses a service-role key", () => {
    expect(isPublishableKey(jwt("service_role"))).toBe(false);
  });

  it("refuses anything else", () => {
    expect(isPublishableKey(undefined)).toBe(false);
    expect(isPublishableKey("")).toBe(false);
    expect(isPublishableKey("sb_secret_abcdefghij")).toBe(false);
    expect(isPublishableKey("not.a.key")).toBe(false);
  });
});
