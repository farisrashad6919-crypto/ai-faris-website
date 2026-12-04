import { notFound } from "next/navigation";

import { getStore } from "./store";
import type { Student } from "./types";

/** Token URLs are the only credential a student has. Unknown, rotated or archived tokens all look like a 404. */
export async function getStudentOr404(token: string): Promise<Student> {
  const student = token.length >= 20 && token.length <= 64 ? await getStore().getStudentByToken(token) : null;
  if (!student) notFound();
  return student;
}

export async function findStudent(token: string): Promise<Student | null> {
  if (token.length < 20 || token.length > 64) return null;
  return getStore().getStudentByToken(token);
}
