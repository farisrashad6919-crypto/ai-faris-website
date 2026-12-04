import { z } from "zod";

import { tracks } from "./types";

export const safeUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full web address starting with https://");

const optionalDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable());

const band = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .pipe(
    z
      .number()
      .min(1)
      .max(9)
      .refine((n) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9, "Use half bands, such as 6.5")
      .nullable(),
  );

export const studentSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80),
  track: z.enum(tracks),
  targetBand: band,
  examDate: optionalDate,
  notes: z.string().trim().max(2000).default(""),
});

export const goalSchema = z.object({ targetBand: band, examDate: optionalDate });

export const linkSchema = z.object({
  url: safeUrl,
  title: z.string().trim().min(1, "Enter a title").max(160),
  note: z.string().trim().max(600).default(""),
  studentId: z.string().trim().max(40).transform((v) => (v === "" || v === "all" ? null : v)),
  dueDate: optionalDate,
});

export const promptSchema = z.object({
  task: z.enum(["task1", "task2"]),
  track: z.enum(["academic", "general", "both"]).transform((v) => (v === "both" ? null : v)),
  title: z.string().trim().min(1).max(160),
  text: z.string().trim().min(10).max(4000),
  imageUrl: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(safeUrl.nullable()),
});

const score = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .pipe(z.number().min(0).max(9).refine((n) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9, "Half bands only").nullable());

export const feedbackSchema = z.object({
  submissionId: z.string().min(1).max(40),
  taskScore: score,
  coherenceScore: score,
  lexicalScore: score,
  grammarScore: score,
  taskComment: z.string().trim().max(4000).default(""),
  coherenceComment: z.string().trim().max(4000).default(""),
  lexicalComment: z.string().trim().max(4000).default(""),
  grammarComment: z.string().trim().max(4000).default(""),
  comments: z.string().trim().max(8000).default(""),
  bandEstimate: score,
});

export const draftSchema = z.object({
  task: z.enum(["task1", "task2"]),
  promptId: z.string().max(60).nullable(),
  promptTitle: z.string().max(200),
  promptText: z.string().max(5000),
  body: z.string().max(12000),
  secondsUsed: z.number().int().min(0).max(60 * 60 * 6),
  timerMinutes: z.number().int().refine((n) => [20, 40, 60].includes(n)).nullable(),
  overTime: z.boolean(),
});
export type DraftPayload = z.infer<typeof draftSchema>;

export function fieldErrors(error: z.ZodError): string {
  return error.issues.map((i) => i.message).join(" ");
}
