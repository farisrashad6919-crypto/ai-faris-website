import type {
  ContactMessage,
  DrillAnswer,
  Feedback,
  HubLink,
  IeltsTrack,
  PlacementAttempt,
  Student,
  Submission,
  WritingPrompt,
  WritingTask,
} from "../types";

export type NewStudent = {
  name: string;
  track: IeltsTrack;
  targetBand?: number | null;
  examDate?: string | null;
  notes?: string;
};

export type StudentPatch = Partial<
  Pick<Student, "name" | "track" | "targetBand" | "examDate" | "notes" | "archived">
>;

export type DraftInput = {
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
};

export type FeedbackInput = Omit<Feedback, "id" | "returnedAt" | "updatedAt">;

export type QueueItem = Submission & { studentName: string; track: IeltsTrack };

/** Everything the portal stores. One implementation talks to Postgres, one lives in memory for local dev and tests. */
export interface IeltsStore {
  createStudent(input: NewStudent): Promise<Student>;
  listStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | null>;
  getStudentByToken(token: string): Promise<Student | null>;
  updateStudent(id: string, patch: StudentPatch): Promise<Student | null>;
  /** Gives the student a new private link. The old one stops working immediately. */
  rotateToken(id: string): Promise<Student | null>;
  touchStudent(id: string): Promise<void>;
  deleteStudent(id: string): Promise<void>;

  createLink(input: {
    url: string;
    title: string;
    note: string;
    studentId: string | null;
    dueDate: string | null;
  }): Promise<HubLink>;
  listLinks(): Promise<HubLink[]>;
  listLinksForStudent(studentId: string): Promise<HubLink[]>;
  deleteLink(id: string): Promise<void>;
  setLinkDone(studentId: string, linkId: string, done: boolean): Promise<void>;
  listLinkDone(studentId: string): Promise<string[]>;

  createPrompt(input: Omit<WritingPrompt, "id" | "createdAt">): Promise<WritingPrompt>;
  listPrompts(): Promise<WritingPrompt[]>;
  deletePrompt(id: string): Promise<void>;

  /** One open draft per student and task. Returns the draft, creating it on first save. */
  saveDraft(input: DraftInput): Promise<Submission>;
  getDraft(studentId: string, task: WritingTask): Promise<Submission | null>;
  submitDraft(studentId: string, submissionId: string, input: Omit<DraftInput, "studentId">): Promise<Submission | null>;
  getSubmission(id: string): Promise<Submission | null>;
  listSubmissionsForStudent(studentId: string): Promise<Submission[]>;
  listQueue(): Promise<QueueItem[]>;
  /** Submissions that were returned and not yet seen are not tracked in phase 1. */

  getFeedback(submissionId: string): Promise<Feedback | null>;
  /** Saves the marking. When `returnNow` is true it also marks the submission as returned. */
  saveFeedback(input: FeedbackInput, returnNow: boolean): Promise<Feedback>;

  addAttempt(input: Omit<PlacementAttempt, "id" | "takenAt">): Promise<PlacementAttempt>;
  listAttempts(studentId: string): Promise<PlacementAttempt[]>;
  setPlacement(studentId: string, level: string): Promise<void>;

  recordDrill(studentId: string, itemId: string, correct: boolean): Promise<DrillAnswer>;
  listDrill(studentId: string): Promise<DrillAnswer[]>;

  addContact(payload: Record<string, unknown>): Promise<ContactMessage>;
  listContacts(): Promise<ContactMessage[]>;
}
