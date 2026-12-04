import type {
  ContactMessage,
  DrillAnswer,
  Feedback,
  HubLink,
  PlacementAttempt,
  Student,
  Submission,
  WritingPrompt,
  WritingTask,
} from "../types";
import { newId, newToken } from "./ids";
import type { IeltsStore } from "./types";

const now = () => new Date().toISOString();

/** In-memory store for local development and tests. Data disappears when the server restarts. */
export function createMemoryStore(): IeltsStore {
  const students = new Map<string, Student>();
  const links = new Map<string, HubLink>();
  const progress = new Set<string>();
  const prompts = new Map<string, WritingPrompt>();
  const submissions = new Map<string, Submission>();
  const feedback = new Map<string, Feedback>();
  const attempts: PlacementAttempt[] = [];
  const drills: DrillAnswer[] = [];
  const contacts: ContactMessage[] = [];

  const byNewest = <T extends { createdAt: string }>(rows: T[]) =>
    [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    async createStudent(input) {
      const student: Student = {
        id: newId(),
        name: input.name,
        track: input.track,
        token: newToken(),
        targetBand: input.targetBand ?? null,
        examDate: input.examDate ?? null,
        placementLevel: null,
        placementAt: null,
        notes: input.notes ?? "",
        archived: false,
        createdAt: now(),
        lastSeenAt: null,
      };
      students.set(student.id, student);
      return { ...student };
    },
    async listStudents() {
      return byNewest([...students.values()]).map((s) => ({ ...s }));
    },
    async getStudent(id) {
      const s = students.get(id);
      return s ? { ...s } : null;
    },
    async getStudentByToken(token) {
      const s = [...students.values()].find((row) => row.token === token && !row.archived);
      return s ? { ...s } : null;
    },
    async updateStudent(id, patch) {
      const s = students.get(id);
      if (!s) return null;
      Object.assign(s, patch);
      return { ...s };
    },
    async rotateToken(id) {
      const s = students.get(id);
      if (!s) return null;
      s.token = newToken();
      return { ...s };
    },
    async touchStudent(id) {
      const s = students.get(id);
      if (s) s.lastSeenAt = now();
    },
    async deleteStudent(id) {
      students.delete(id);
      for (const l of [...links.values()]) if (l.studentId === id) links.delete(l.id);
      for (const sub of [...submissions.values()]) {
        if (sub.studentId === id) {
          submissions.delete(sub.id);
          feedback.delete(sub.id);
        }
      }
    },

    async createLink(input) {
      const link: HubLink = { id: newId(), createdAt: now(), ...input };
      links.set(link.id, link);
      return { ...link };
    },
    async listLinks() {
      return byNewest([...links.values()]);
    },
    async listLinksForStudent(studentId) {
      return byNewest([...links.values()].filter((l) => l.studentId === null || l.studentId === studentId));
    },
    async deleteLink(id) {
      links.delete(id);
    },
    async setLinkDone(studentId, linkId, done) {
      const key = `${studentId}:${linkId}`;
      if (done) progress.add(key);
      else progress.delete(key);
    },
    async listLinkDone(studentId) {
      return [...progress].filter((k) => k.startsWith(`${studentId}:`)).map((k) => k.split(":")[1]);
    },

    async createPrompt(input) {
      const prompt: WritingPrompt = { id: newId(), createdAt: now(), ...input };
      prompts.set(prompt.id, prompt);
      return { ...prompt };
    },
    async listPrompts() {
      return byNewest([...prompts.values()]);
    },
    async deletePrompt(id) {
      prompts.delete(id);
    },

    async saveDraft(input) {
      const existing = [...submissions.values()].find(
        (s) => s.studentId === input.studentId && s.task === input.task && s.status === "draft",
      );
      if (existing) {
        Object.assign(existing, input, { updatedAt: now() });
        return { ...existing };
      }
      const sub: Submission = {
        id: newId(),
        ...input,
        status: "draft",
        createdAt: now(),
        updatedAt: now(),
        submittedAt: null,
      };
      submissions.set(sub.id, sub);
      return { ...sub };
    },
    async getDraft(studentId, task: WritingTask) {
      const d = [...submissions.values()].find(
        (s) => s.studentId === studentId && s.task === task && s.status === "draft",
      );
      return d ? { ...d } : null;
    },
    async submitDraft(studentId, submissionId, input) {
      const s = submissions.get(submissionId);
      if (!s || s.studentId !== studentId || s.status !== "draft") return null;
      Object.assign(s, input, { status: "submitted", submittedAt: now(), updatedAt: now() });
      return { ...s };
    },
    async getSubmission(id) {
      const s = submissions.get(id);
      return s ? { ...s } : null;
    },
    async listSubmissionsForStudent(studentId) {
      return byNewest([...submissions.values()].filter((s) => s.studentId === studentId)).map((s) => ({ ...s }));
    },
    async listQueue() {
      return [...submissions.values()]
        .filter((s) => s.status === "submitted")
        .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""))
        .map((s) => {
          const st = students.get(s.studentId);
          return { ...s, studentName: st?.name ?? "Unknown", track: st?.track ?? "academic" };
        });
    },

    async getFeedback(submissionId) {
      const f = feedback.get(submissionId);
      return f ? { ...f, tags: [...f.tags] } : null;
    },
    async saveFeedback(input, returnNow) {
      const prev = feedback.get(input.submissionId);
      const fb: Feedback = {
        id: prev?.id ?? newId(),
        ...input,
        returnedAt: returnNow ? now() : (prev?.returnedAt ?? null),
        updatedAt: now(),
      };
      feedback.set(input.submissionId, fb);
      const sub = submissions.get(input.submissionId);
      if (sub && returnNow) sub.status = "returned";
      return { ...fb };
    },

    async addAttempt(input) {
      const a: PlacementAttempt = { id: newId(), takenAt: now(), ...input };
      attempts.push(a);
      return a;
    },
    async listAttempts(studentId) {
      return attempts.filter((a) => a.studentId === studentId).sort((a, b) => b.takenAt.localeCompare(a.takenAt));
    },
    async setPlacement(studentId, level) {
      const s = students.get(studentId);
      if (s) {
        s.placementLevel = level;
        s.placementAt = now();
      }
    },

    async recordDrill(studentId, itemId, correct) {
      const d: DrillAnswer = { id: newId(), studentId, itemId, correct, answeredAt: now() };
      drills.push(d);
      return d;
    },
    async listDrill(studentId) {
      return drills.filter((d) => d.studentId === studentId);
    },

    async addContact(payload) {
      const c: ContactMessage = { id: newId(), payload, createdAt: now() };
      contacts.push(c);
      return c;
    },
    async listContacts() {
      return byNewest(contacts);
    },
  };
}
