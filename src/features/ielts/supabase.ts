import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { isPublishableKey } from "./keys";

export function portalConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && isPublishableKey(key) ? { url, key: key as string } : null;
}

export async function portalClient() {
  const config = portalConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll() { return jar.getAll(); },
      setAll(values) {
        try { for (const { name, value, options } of values) jar.set(name, value, options); }
        catch { /* Server Components cannot write cookies. The proxy refreshes them. */ }
      },
    },
  });
}

export async function portalTutor() {
  const client = await portalClient();
  if (!client) return { state: "offline" } as const;
  const result = await client.auth.getClaims();
  if (!result.data?.claims?.sub) redirect("/ielts/login");
  const { data: isTutor, error } = await client.rpc("ielts_is_tutor");
  if (error) return { state: "offline" } as const;
  if (isTutor !== true) return { state: "not-tutor" } as const;
  return { state: "ready", client, accountId: result.data.claims.sub } as const;
}

export async function portalStudent() {
  const client = await portalClient();
  if (!client) return { state: "offline" } as const;
  const result = await client.auth.getClaims();
  if (!result.data?.claims?.sub) redirect("/ielts/login");
  const { data: student, error } = await client.from("ielts_students")
    .select("display_name,track,target_half_steps,exam_date")
    .eq("account_id", result.data.claims.sub).is("archived_at", null).maybeSingle();
  if (error) return { state: "offline" } as const;
  if (!student) return { state: "not-enrolled" } as const;
  return { state: "ready", student, client, accountId: result.data.claims.sub } as const;
}
