"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { portalTutor } from "./supabase";

export type MarkResult = { message: string; ok?: boolean };

const markInput = z.object({
  writing: z.uuid(),
  intent: z.enum(["draft", "release"]),
  criterion_1: z.coerce.number().int().min(0).max(18),
  criterion_2: z.coerce.number().int().min(0).max(18),
  criterion_3: z.coerce.number().int().min(0).max(18),
  criterion_4: z.coerce.number().int().min(0).max(18),
  reason_1: z.string().trim().min(10).max(2000),
  reason_2: z.string().trim().min(10).max(2000),
  reason_3: z.string().trim().min(10).max(2000),
  reason_4: z.string().trim().min(10).max(2000),
});

type QueueRow = { writing_id: string };

export async function saveMark(_previous: MarkResult, form: FormData): Promise<MarkResult> {
  const input = markInput.safeParse(Object.fromEntries(form));
  if (!input.success) return { message: "Give all four criteria a band and a short reason." };

  const access = await portalTutor();
  if (access.state !== "ready") return { message: "Not allowed." };

  const { data: writing, error: writingError } = await access.client
    .from("ielts_writing").select("id,student_id").eq("id", input.data.writing).maybeSingle();
  if (writingError || !writing) return { message: "That answer could not be found." };

  const release = input.data.intent === "release";
  const values = {
    criterion_1: input.data.criterion_1,
    criterion_2: input.data.criterion_2,
    criterion_3: input.data.criterion_3,
    criterion_4: input.data.criterion_4,
    reason_1: input.data.reason_1,
    reason_2: input.data.reason_2,
    reason_3: input.data.reason_3,
    reason_4: input.data.reason_4,
  };

  const { data: existing, error: existingError } = await access.client
    .from("ielts_assessments").select("id,published_at").eq("writing_id", writing.id).maybeSingle();
  if (existingError) return { message: "Could not open the mark. Try again." };

  if (existing) {
    const patch = release && !existing.published_at ? { ...values, published_at: new Date().toISOString() } : values;
    const { error } = await access.client.from("ielts_assessments").update(patch).eq("id", existing.id);
    if (error) return { message: "Could not save. Try again." };
  } else {
    const { error } = await access.client.from("ielts_assessments").insert({
      student_id: writing.student_id,
      writing_id: writing.id,
      rubric: "writing",
      ...values,
      published_at: release ? new Date().toISOString() : null,
    });
    if (error) return { message: "Could not save. Try again." };
  }

  if (!release || existing?.published_at) {
    return {
      ok: true,
      message: existing?.published_at
        ? "Change saved. The student sees the corrected mark."
        : "Draft saved. The student cannot see it yet.",
    };
  }

  // Go straight to the next submission so marking stays one loop.
  const { data: queue } = await access.client.rpc("ielts_tutor_queue");
  const next = ((queue ?? []) as QueueRow[]).find((row) => row.writing_id !== writing.id);
  redirect(next ? `/ielts/tutor/${next.writing_id}` : "/ielts/tutor?released=1");
}
