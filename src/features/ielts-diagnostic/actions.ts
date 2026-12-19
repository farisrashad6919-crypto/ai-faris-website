"use server";

import { z } from "zod";
import { hasListeningAudio } from "./availability";
import { listening } from "./listening";
import { readingByTrack } from "./reading";
import { scorePractice, type RawSectionResult } from "./scoring";

const request = z.object({
  track: z.enum(["academic", "general"]), skill: z.enum(["reading", "listening", "both"]),
  answers: z.record(z.string().max(12), z.string().max(160)),
});

export async function markDiagnostic(input: unknown): Promise<{ results: RawSectionResult[] } | { error: string }> {
  const parsed = request.safeParse(input);
  if (!parsed.success) return { error: "We could not check these answers. Please try again." };
  const { track, skill, answers } = parsed.data;
  if (skill !== "reading" && !hasListeningAudio()) return { error: "Listening is not open right now." };
  const sections = [...(skill === "listening" ? [] : readingByTrack[track]), ...(skill === "reading" ? [] : listening)];
  const ids = new Set(sections.flatMap((section) => section.items.map((item) => item.id)));
  if (Object.keys(answers).some((id) => !ids.has(id))) return { error: "Those answers do not match this test. Start again." };
  if (!Object.values(answers).some((answer) => answer.trim())) return { error: "Try at least one question before you check your answers." };
  return { results: scorePractice(sections, answers) };
}
