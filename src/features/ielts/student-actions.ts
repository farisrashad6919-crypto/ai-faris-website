"use server";

import { findStudent } from "./student-session";
import { getStore } from "./store";
import { getPracticeItem } from "./practice/bank";
import { countWords } from "./writing/prompts";
import { draftSchema, goalSchema, type DraftPayload } from "./validation";
import { redirect } from "next/navigation";

export type ActionResult = { ok: boolean; message?: string; submissionId?: string; savedAt?: string };

export async function saveDraftAction(token: string, payload: DraftPayload): Promise<ActionResult> {
  const student = await findStudent(token);
  if (!student) return { ok: false, message: "This link is no longer active." };
  const parsed = draftSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, message: "Could not save that draft." };
  const draft = await getStore().saveDraft({
    studentId: student.id,
    ...parsed.data,
    wordCount: countWords(parsed.data.body),
  });
  return { ok: true, submissionId: draft.id, savedAt: draft.updatedAt };
}

export async function submitWritingAction(token: string, payload: DraftPayload): Promise<ActionResult> {
  const student = await findStudent(token);
  if (!student) return { ok: false, message: "This link is no longer active." };
  const parsed = draftSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, message: "Could not submit that text." };
  if (countWords(parsed.data.body) < 20) return { ok: false, message: "Write a little more before you submit." };
  const store = getStore();
  const draft = await store.saveDraft({ studentId: student.id, ...parsed.data, wordCount: countWords(parsed.data.body) });
  const { task, promptId, promptTitle, promptText, body, secondsUsed, timerMinutes, overTime } = parsed.data;
  const submitted = await store.submitDraft(student.id, draft.id, {
    task, promptId, promptTitle, promptText, body, secondsUsed, timerMinutes, overTime,
    wordCount: countWords(body),
  });
  if (!submitted) return { ok: false, message: "That draft was already submitted." };
  return { ok: true, submissionId: submitted.id };
}

export async function toggleLinkAction(token: string, linkId: string, done: boolean): Promise<ActionResult> {
  const student = await findStudent(token);
  if (!student) return { ok: false, message: "This link is no longer active." };
  const links = await getStore().listLinksForStudent(student.id);
  if (!links.some((l) => l.id === linkId)) return { ok: false };
  await getStore().setLinkDone(student.id, linkId, done);
  return { ok: true };
}

export async function updateGoalAction(form: FormData) {
  const token = String(form.get("token") ?? "");
  const student = await findStudent(token);
  if (!student) redirect("/ielts");
  const parsed = goalSchema.safeParse({
    targetBand: String(form.get("targetBand") ?? ""),
    examDate: String(form.get("examDate") ?? ""),
  });
  if (parsed.success) await getStore().updateStudent(student!.id, parsed.data);
  redirect(`/ielts/s/${token}?${parsed.success ? "ok=Goal+saved" : "error=Check+the+band+and+date"}`);
}

export type DrillResult = { ok: boolean; correct?: boolean; answerIndex?: number; explanation?: string };

export async function answerPracticeAction(token: string, itemId: string, choice: number): Promise<DrillResult> {
  const student = await findStudent(token);
  const item = getPracticeItem(itemId);
  if (!student || !item || !Number.isInteger(choice) || choice < 0 || choice >= item.options.length) return { ok: false };
  const correct = choice === item.answerIndex;
  await getStore().recordDrill(student.id, item.id, correct);
  return { ok: true, correct, answerIndex: item.answerIndex, explanation: item.explanation };
}
