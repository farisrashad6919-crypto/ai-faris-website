"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  assertAdmin,
  clearAdminCookie,
  clearLoginFailures,
  isAdminConfigured,
  loginAllowed,
  passwordMatches,
  recordLoginFailure,
  setAdminCookie,
} from "./auth";
import { getStore } from "./store";
import { weakSpotTags } from "./types";
import { feedbackSchema, fieldErrors, linkSchema, promptSchema, studentSchema } from "./validation";

const text = (form: FormData, key: string) => String(form.get(key) ?? "");
const back = (path: string, kind: "ok" | "error", message: string): never =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(message)}`);

export async function loginAction(form: FormData) {
  if (!isAdminConfigured()) back("/ielts/admin/login", "error", "The admin password is not set up on the server yet.");
  const gate = await loginAllowed();
  if (!gate.ok) back("/ielts/admin/login", "error", "Too many tries. Wait 15 minutes and try again.");
  if (!passwordMatches(text(form, "password"))) {
    recordLoginFailure(gate.ip);
    back("/ielts/admin/login", "error", "Wrong password.");
  }
  clearLoginFailures(gate.ip);
  await setAdminCookie();
  redirect("/ielts/admin");
}

export async function logoutAction() {
  await clearAdminCookie();
  redirect("/ielts/admin/login");
}

export async function createStudentAction(form: FormData) {
  await assertAdmin();
  const parsed = studentSchema.safeParse({
    name: text(form, "name"),
    track: text(form, "track"),
    targetBand: text(form, "targetBand"),
    examDate: text(form, "examDate"),
    notes: text(form, "notes"),
  });
  if (!parsed.success) back("/ielts/admin", "error", fieldErrors(parsed.error));
  const student = await getStore().createStudent(parsed.data!);
  redirect(`/ielts/admin/students/${student.id}?ok=${encodeURIComponent("Student added. Copy their private link below.")}`);
}

export async function updateStudentAction(form: FormData) {
  await assertAdmin();
  const id = text(form, "id");
  const path = `/ielts/admin/students/${id}`;
  const parsed = studentSchema.safeParse({
    name: text(form, "name"),
    track: text(form, "track"),
    targetBand: text(form, "targetBand"),
    examDate: text(form, "examDate"),
    notes: text(form, "notes"),
  });
  if (!parsed.success) back(path, "error", fieldErrors(parsed.error));
  const updated = await getStore().updateStudent(id, parsed.data!);
  if (!updated) back("/ielts/admin", "error", "Student not found.");
  back(path, "ok", "Saved.");
}

export async function setPlacementManuallyAction(form: FormData) {
  await assertAdmin();
  const id = text(form, "id");
  const level = text(form, "level");
  if (!["Pre-A1", "A1", "A2", "B1", "B2", "C1", "C2"].includes(level)) back(`/ielts/admin/students/${id}`, "error", "Pick a level.");
  await getStore().setPlacement(id, level);
  back(`/ielts/admin/students/${id}`, "ok", "Placement level updated.");
}

export async function rotateTokenAction(form: FormData) {
  await assertAdmin();
  const id = text(form, "id");
  const updated = await getStore().rotateToken(id);
  if (!updated) back("/ielts/admin", "error", "Student not found.");
  back(`/ielts/admin/students/${id}`, "ok", "New link created. The old link no longer works.");
}

export async function archiveStudentAction(form: FormData) {
  await assertAdmin();
  const id = text(form, "id");
  const archive = text(form, "archive") === "1";
  await getStore().updateStudent(id, { archived: archive });
  back(`/ielts/admin/students/${id}`, "ok", archive ? "Student archived. Their link stops working." : "Student restored.");
}

export async function createLinkAction(form: FormData) {
  await assertAdmin();
  const parsed = linkSchema.safeParse({
    url: text(form, "url"),
    title: text(form, "title"),
    note: text(form, "note"),
    studentId: text(form, "studentId"),
    dueDate: text(form, "dueDate"),
  });
  if (!parsed.success) back("/ielts/admin/links", "error", fieldErrors(parsed.error));
  const data = parsed.data!;
  if (data.studentId && !(await getStore().getStudent(data.studentId))) back("/ielts/admin/links", "error", "Student not found.");
  await getStore().createLink(data);
  back("/ielts/admin/links", "ok", "Link added.");
}

export async function deleteLinkAction(form: FormData) {
  await assertAdmin();
  await getStore().deleteLink(text(form, "id"));
  back("/ielts/admin/links", "ok", "Link removed.");
}

export async function createPromptAction(form: FormData) {
  await assertAdmin();
  const parsed = promptSchema.safeParse({
    task: text(form, "task"),
    track: text(form, "track") || "both",
    title: text(form, "title"),
    text: text(form, "text"),
    imageUrl: text(form, "imageUrl"),
  });
  if (!parsed.success) back("/ielts/admin/prompts", "error", fieldErrors(parsed.error));
  await getStore().createPrompt(parsed.data!);
  back("/ielts/admin/prompts", "ok", "Prompt added.");
}

export async function deletePromptAction(form: FormData) {
  await assertAdmin();
  await getStore().deletePrompt(text(form, "id"));
  back("/ielts/admin/prompts", "ok", "Prompt removed.");
}

/** Saves the marking. The "intent" button decides between keeping a draft and returning it to the student. */
export async function saveFeedbackAction(form: FormData) {
  await assertAdmin();
  const parsed = feedbackSchema.safeParse({
    submissionId: text(form, "submissionId"),
    taskScore: text(form, "taskScore"),
    coherenceScore: text(form, "coherenceScore"),
    lexicalScore: text(form, "lexicalScore"),
    grammarScore: text(form, "grammarScore"),
    taskComment: text(form, "taskComment"),
    coherenceComment: text(form, "coherenceComment"),
    lexicalComment: text(form, "lexicalComment"),
    grammarComment: text(form, "grammarComment"),
    comments: text(form, "comments"),
    bandEstimate: text(form, "bandEstimate"),
  });
  const path = `/ielts/admin/review/${text(form, "submissionId")}`;
  if (!parsed.success) back(path, "error", fieldErrors(parsed.error));
  const data = parsed.data!;
  const submission = await getStore().getSubmission(data.submissionId);
  if (!submission || submission.status === "draft") back("/ielts/admin/review", "error", "That submission is not ready for marking.");

  const allowed = new Set<string>(weakSpotTags);
  const tags = [...new Set(form.getAll("tags").map(String).filter((t) => allowed.has(t)))];
  const returnNow = text(form, "intent") === "return";
  if (returnNow && data.bandEstimate === null && !data.comments) {
    back(path, "error", "Add a band estimate or a comment before returning it.");
  }
  await getStore().saveFeedback({ ...data, tags }, returnNow);
  revalidatePath("/ielts/admin/review");
  if (returnNow) back("/ielts/admin/review", "ok", "Returned to the student.");
  back(path, "ok", "Draft saved. The student cannot see it yet.");
}
