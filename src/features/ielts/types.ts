export const tracks = ["academic", "general"] as const;
export type IeltsTrack = (typeof tracks)[number];

export const cefrLevels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof cefrLevels)[number];

export type WritingTask = "task1" | "task2";
export type SubmissionStatus = "draft" | "submitted" | "returned";

export type Student = {
  id: string;
  name: string;
  track: IeltsTrack;
  /** Secret URL token. Treated like a password: never log it, never show it to other students. */
  token: string;
  targetBand: number | null;
  examDate: string | null; // YYYY-MM-DD
  placementLevel: string | null; // CEFR level, or "Pre-A1"
  placementAt: string | null;
  notes: string;
  archived: boolean;
  createdAt: string;
  lastSeenAt: string | null;
};

export type HubLink = {
  id: string;
  url: string;
  title: string;
  note: string;
  /** null means assigned to every student. */
  studentId: string | null;
  dueDate: string | null;
  createdAt: string;
};

export type WritingPrompt = {
  id: string;
  task: WritingTask;
  /** null means usable for both tracks. */
  track: IeltsTrack | null;
  title: string;
  text: string;
  imageUrl: string | null;
  createdAt: string;
};

export type Submission = {
  id: string;
  studentId: string;
  task: WritingTask;
  promptId: string | null;
  promptTitle: string;
  promptText: string;
  body: string;
  wordCount: number;
  secondsUsed: number;
  timerMinutes: number | null;
  overTime: boolean;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
};

export type Feedback = {
  id: string;
  submissionId: string;
  taskScore: number | null;
  coherenceScore: number | null;
  lexicalScore: number | null;
  grammarScore: number | null;
  taskComment: string;
  coherenceComment: string;
  lexicalComment: string;
  grammarComment: string;
  comments: string;
  bandEstimate: number | null;
  tags: string[];
  returnedAt: string | null;
  updatedAt: string;
};

export type PlacementAttempt = {
  id: string;
  studentId: string | null;
  level: string;
  breakdown: { level: string; asked: number; correct: number; outcome: string }[];
  takenAt: string;
};

export type DrillAnswer = {
  id: string;
  studentId: string;
  itemId: string;
  correct: boolean;
  answeredAt: string;
};

export type ContactMessage = {
  id: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

export const ieltsCriteria = [
  { key: "task", scoreKey: "taskScore", commentKey: "taskComment" },
  { key: "coherence", scoreKey: "coherenceScore", commentKey: "coherenceComment" },
  { key: "lexical", scoreKey: "lexicalScore", commentKey: "lexicalComment" },
  { key: "grammar", scoreKey: "grammarScore", commentKey: "grammarComment" },
] as const;

export function criterionLabel(task: WritingTask, key: string) {
  switch (key) {
    case "task":
      return task === "task1" ? "Task Achievement" : "Task Response";
    case "coherence":
      return "Coherence and Cohesion";
    case "lexical":
      return "Lexical Resource";
    default:
      return "Grammatical Range and Accuracy";
  }
}

export const weakSpotTags = [
  "Task not fully answered",
  "No clear overview",
  "Weak position",
  "Paragraphing",
  "Linking words",
  "Repetition",
  "Collocations",
  "Word choice",
  "Spelling",
  "Articles",
  "Tenses",
  "Subject-verb agreement",
  "Punctuation",
  "Complex sentences",
  "Register / tone",
  "Under word count",
] as const;
