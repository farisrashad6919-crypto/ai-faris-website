import postgres from "postgres";

import { createMemoryStore } from "./memory";
import { createPostgresStore, type Row } from "./postgres";
import type { IeltsStore } from "./types";

export class StoreNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set. The IELTS portal needs a Postgres database in production.");
  }
}

type Globals = typeof globalThis & { __ieltsStore?: IeltsStore };

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Production uses Postgres through DATABASE_URL. Without it, development and tests use an in-memory store.
 * Production without DATABASE_URL fails loudly so data is never silently thrown away.
 */
export function getStore(): IeltsStore {
  const g = globalThis as Globals;
  if (g.__ieltsStore) return g.__ieltsStore;

  const url = process.env.DATABASE_URL;
  if (url) {
    const sql = postgres(url, { max: 5, idle_timeout: 20, prepare: false });
    g.__ieltsStore = createPostgresStore(
      async (text, params) => (await sql.unsafe(text, (params ?? []) as never[])) as unknown as Row[],
    );
  } else if (process.env.NODE_ENV === "production") {
    throw new StoreNotConfiguredError();
  } else {
    g.__ieltsStore = createMemoryStore();
  }
  return g.__ieltsStore;
}

/** Test hook: replace the store. */
export function setStoreForTests(store: IeltsStore | undefined) {
  (globalThis as Globals).__ieltsStore = store;
}
