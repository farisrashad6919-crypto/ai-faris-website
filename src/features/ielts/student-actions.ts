"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { portalClient, portalStudent } from "./supabase";
import { promptsFor, type StarterPrompt } from "./writing/prompts";

export type FormResult = { ok?: boolean; message: string; receipt?: string };

export async function signIn(_previous: FormResult, form: FormData): Promise<FormResult> {
  const credentials = z.object({ email: z.email().max(254), password: z.string().min(1).max(1024) }).safeParse({
    email: String(form.get("email") ?? "").trim(), password: form.get("password"),
  });
  if (!credentials.success) return { message: "Check your email and password." };
  const client = await portalClient();
  if (!client) return { message: "The student area is not ready yet." };
  const { error } = await client.auth.signInWithPassword(credentials.data);
  if (error) return { message: "Could not sign in. Check your email and password, then try again." };
  const { data: isTutor } = await client.rpc("ielts_is_tutor");
  redirect(isTutor === true ? "/ielts/tutor" : "/ielts/portal");
}

export async function signOut() {
  const client = await portalClient();
  if (client) await client.auth.signOut({ scope: "local" });
  redirect("/ielts/login");
}

const submission = z.object({
  id: z.uuid(), task: z.enum(["task1", "task2"]), prompt: z.string().max(160),
  body: z.string().min(1).max(12000).refine((s) => /\S/.test(s)), seconds: z.coerce.number().int().min(0).max(21600),
});

export async function submitWriting(_previous: FormResult, form: FormData): Promise<FormResult> {
  const input = submission.safeParse(Object.fromEntries(form));
  if (!input.success) return { message: "Check your answer before you send it." };
  const access = await portalStudent();
  if (access.state !== "ready") return { message: "Could not send your answer. Copy it before you close this page." };
  const selected = promptsFor(input.data.task, access.student.track).find((p: StarterPrompt) => p.id === input.data.prompt);
  if (!selected) return { message: "That question is not available for your test." };
  const { data, error } = await access.client.rpc("ielts_submit_writing", {
    request_id: input.data.id, task: input.data.task, prompt_key: selected.id,
    prompt_text: selected.text, body: input.data.body, seconds_used: input.data.seconds,
  });
  if (error || !data) return { message: "No receipt yet. Keep your text, then try again without changing it." };
  return { ok: true, message: "Sent to Faris for marking.", receipt: data };
}
