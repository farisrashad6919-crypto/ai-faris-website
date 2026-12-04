// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryStore } from "@/features/ielts/store/memory";
import { setStoreForTests } from "@/features/ielts/store";

import { deliverLead } from "./lead-delivery";

beforeEach(() => {
  vi.stubEnv("GOOGLE_APPS_SCRIPT_LEADS_ENDPOINT", "");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});
afterEach(() => {
  setStoreForTests(undefined);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("deliverLead", () => {
  it("saves the enquiry when a database is configured", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example");
    const store = createMemoryStore();
    setStoreForTests(store);
    await expect(deliverLead({ fullName: "Sam", goal: "IELTS 7" })).resolves.toEqual({ ok: true });
    expect((await store.listContacts())[0].payload).toMatchObject({ fullName: "Sam" });
  });

  it("fails in production when nothing is set up to store the message", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    await expect(deliverLead({ fullName: "Sam" })).rejects.toThrow(/could not be stored/);
  });

  it("keeps the message and reports success if only the Apps Script call fails", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example");
    vi.stubEnv("GOOGLE_APPS_SCRIPT_LEADS_ENDPOINT", "https://script.example/exec");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    const store = createMemoryStore();
    setStoreForTests(store);
    await expect(deliverLead({ fullName: "Sam" })).resolves.toEqual({ ok: true });
    expect(await store.listContacts()).toHaveLength(1);
  });

  it("reports failure when the Apps Script call fails and nothing else stored the message", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("GOOGLE_APPS_SCRIPT_LEADS_ENDPOINT", "https://script.example/exec");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 500 })));
    await expect(deliverLead({ fullName: "Sam" })).rejects.toThrow();
  });
});
