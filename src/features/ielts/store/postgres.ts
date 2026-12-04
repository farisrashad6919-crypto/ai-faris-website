import type {
  ContactMessage,
  DrillAnswer,
  Feedback,
  HubLink,
  PlacementAttempt,
  Student,
  Submission,
  WritingPrompt,
} from "../types";
import { newId, newToken } from "./ids";
import type { IeltsStore } from "./types";

export type Row = Record<string, unknown>;
/** Runs one parameterised SQL statement ($1, $2, ...) and returns the rows. */
export type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const str = (v: unknown) => (v === null || v === undefined ? null : String(v));
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const iso = (v: unknown) => {
  if (v === null || v === undefined) return null;
  return v instanceof Date ? v.toISOString() : String(v);
};

// Dates and timestamps are cast to text in SQL so every driver returns the same shape.
const STUDENT_COLS = `id, name, track, token, target_band, exam_date::text as exam_date, placement_level,
  placement_at::text as placement_at, notes, archived, created_at::text as created_at, last_seen_at::text as last_seen_at`;
const LINK_COLS = `id, url, title, note, student_id, due_date::text as due_date, created_at::text as created_at`;
const PROMPT_COLS = `id, task, track, title, text, image_url, created_at::text as created_at`;
const SUB_COLS = `id, student_id, task, prompt_id, prompt_title, prompt_text, body, word_count, seconds_used,
  timer_minutes, over_time, status, created_at::text as created_at, updated_at::text as updated_at,
  submitted_at::text as submitted_at`;
const FB_COLS = `id, submission_id, task_score, coherence_score, lexical_score, grammar_score, task_comment,
  coherence_comment, lexical_comment, grammar_comment, comments, band_estimate, tags,
  returned_at::text as returned_at, updated_at::text as updated_at`;

const toStudent = (r: Row): Student => ({
  id: String(r.id),
  name: String(r.name),
  track: r.track as Student["track"],
  token: String(r.token),
  targetBand: num(r.target_band),
  examDate: str(r.exam_date),
  placementLevel: str(r.placement_level),
  placementAt: iso(r.placement_at),
  notes: String(r.notes ?? ""),
  archived: Boolean(r.archived),
  createdAt: String(iso(r.created_at)),
  lastSeenAt: iso(r.last_seen_at),
});
const toLink = (r: Row): HubLink => ({
  id: String(r.id),
  url: String(r.url),
  title: String(r.title),
  note: String(r.note ?? ""),
  studentId: str(r.student_id),
  dueDate: str(r.due_date),
  createdAt: String(iso(r.created_at)),
});
const toPrompt = (r: Row): WritingPrompt => ({
  id: String(r.id),
  task: r.task as WritingPrompt["task"],
  track: (r.track as WritingPrompt["track"]) ?? null,
  title: String(r.title),
  text: String(r.text),
  imageUrl: str(r.image_url),
  createdAt: String(iso(r.created_at)),
});
const toSub = (r: Row): Submission => ({
  id: String(r.id),
  studentId: String(r.student_id),
  task: r.task as Submission["task"],
  promptId: str(r.prompt_id),
  promptTitle: String(r.prompt_title ?? ""),
  promptText: String(r.prompt_text ?? ""),
  body: String(r.body ?? ""),
  wordCount: Number(r.word_count ?? 0),
  secondsUsed: Number(r.seconds_used ?? 0),
  timerMinutes: num(r.timer_minutes),
  overTime: Boolean(r.over_time),
  status: r.status as Submission["status"],
  createdAt: String(iso(r.created_at)),
  updatedAt: String(iso(r.updated_at)),
  submittedAt: iso(r.submitted_at),
});
const toFeedback = (r: Row): Feedback => ({
  id: String(r.id),
  submissionId: String(r.submission_id),
  taskScore: num(r.task_score),
  coherenceScore: num(r.coherence_score),
  lexicalScore: num(r.lexical_score),
  grammarScore: num(r.grammar_score),
  taskComment: String(r.task_comment ?? ""),
  coherenceComment: String(r.coherence_comment ?? ""),
  lexicalComment: String(r.lexical_comment ?? ""),
  grammarComment: String(r.grammar_comment ?? ""),
  comments: String(r.comments ?? ""),
  bandEstimate: num(r.band_estimate),
  tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
  returnedAt: iso(r.returned_at),
  updatedAt: String(iso(r.updated_at)),
});

export function createPostgresStore(q: Query): IeltsStore {
  const one = async <T>(rows: Row[], map: (r: Row) => T) => (rows[0] ? map(rows[0]) : null);

  return {
    async createStudent(i) {
      const rows = await q(
        `insert into ielts_students (id, name, track, token, target_band, exam_date, notes)
         values ($1,$2,$3,$4,$5,$6,$7) returning ${STUDENT_COLS}`,
        [newId(), i.name, i.track, newToken(), i.targetBand ?? null, i.examDate ?? null, i.notes ?? ""],
      );
      return toStudent(rows[0]);
    },
    async listStudents() {
      return (await q(`select ${STUDENT_COLS} from ielts_students order by created_at desc`)).map(toStudent);
    },
    async getStudent(id) {
      return one(await q(`select ${STUDENT_COLS} from ielts_students where id = $1`, [id]), toStudent);
    },
    async getStudentByToken(token) {
      return one(
        await q(`select ${STUDENT_COLS} from ielts_students where token = $1 and archived = false`, [token]),
        toStudent,
      );
    },
    async updateStudent(id, p) {
      const cur = await this.getStudent(id);
      if (!cur) return null;
      const n = { ...cur, ...p };
      return one(
        await q(
          `update ielts_students set name=$2, track=$3, target_band=$4, exam_date=$5, notes=$6, archived=$7
           where id=$1 returning ${STUDENT_COLS}`,
          [id, n.name, n.track, n.targetBand, n.examDate, n.notes, n.archived],
        ),
        toStudent,
      );
    },
    async rotateToken(id) {
      return one(
        await q(`update ielts_students set token=$2 where id=$1 returning ${STUDENT_COLS}`, [id, newToken()]),
        toStudent,
      );
    },
    async touchStudent(id) {
      await q(`update ielts_students set last_seen_at = now() where id = $1`, [id]);
    },
    async deleteStudent(id) {
      await q(`delete from ielts_students where id = $1`, [id]);
    },

    async createLink(i) {
      const rows = await q(
        `insert into ielts_links (id, url, title, note, student_id, due_date) values ($1,$2,$3,$4,$5,$6)
         returning ${LINK_COLS}`,
        [newId(), i.url, i.title, i.note, i.studentId, i.dueDate],
      );
      return toLink(rows[0]);
    },
    async listLinks() {
      return (await q(`select ${LINK_COLS} from ielts_links order by created_at desc`)).map(toLink);
    },
    async listLinksForStudent(studentId) {
      return (
        await q(
          `select ${LINK_COLS} from ielts_links where student_id is null or student_id = $1 order by created_at desc`,
          [studentId],
        )
      ).map(toLink);
    },
    async deleteLink(id) {
      await q(`delete from ielts_links where id = $1`, [id]);
    },
    async setLinkDone(studentId, linkId, done) {
      if (done) {
        await q(
          `insert into ielts_link_progress (student_id, link_id) values ($1,$2) on conflict do nothing`,
          [studentId, linkId],
        );
      } else {
        await q(`delete from ielts_link_progress where student_id=$1 and link_id=$2`, [studentId, linkId]);
      }
    },
    async listLinkDone(studentId) {
      return (await q(`select link_id from ielts_link_progress where student_id = $1`, [studentId])).map((r) =>
        String(r.link_id),
      );
    },

    async createPrompt(i) {
      const rows = await q(
        `insert into ielts_prompts (id, task, track, title, text, image_url) values ($1,$2,$3,$4,$5,$6)
         returning ${PROMPT_COLS}`,
        [newId(), i.task, i.track, i.title, i.text, i.imageUrl],
      );
      return toPrompt(rows[0]);
    },
    async listPrompts() {
      return (await q(`select ${PROMPT_COLS} from ielts_prompts order by created_at desc`)).map(toPrompt);
    },
    async deletePrompt(id) {
      await q(`delete from ielts_prompts where id = $1`, [id]);
    },

    async getDraft(studentId, task) {
      return one(
        await q(
          `select ${SUB_COLS} from ielts_submissions where student_id=$1 and task=$2 and status='draft'
           order by updated_at desc limit 1`,
          [studentId, task],
        ),
        toSub,
      );
    },
    async saveDraft(i) {
      const existing = await this.getDraft(i.studentId, i.task);
      const vals = [i.promptId, i.promptTitle, i.promptText, i.body, i.wordCount, i.secondsUsed, i.timerMinutes, i.overTime];
      if (existing) {
        return toSub(
          (
            await q(
              `update ielts_submissions set prompt_id=$2, prompt_title=$3, prompt_text=$4, body=$5, word_count=$6,
               seconds_used=$7, timer_minutes=$8, over_time=$9, updated_at=now() where id=$1 returning ${SUB_COLS}`,
              [existing.id, ...vals],
            )
          )[0],
        );
      }
      return toSub(
        (
          await q(
            `insert into ielts_submissions (id, student_id, task, prompt_id, prompt_title, prompt_text, body,
               word_count, seconds_used, timer_minutes, over_time) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
             returning ${SUB_COLS}`,
            [newId(), i.studentId, i.task, ...vals],
          )
        )[0],
      );
    },
    async submitDraft(studentId, submissionId, i) {
      return one(
        await q(
          `update ielts_submissions set prompt_id=$3, prompt_title=$4, prompt_text=$5, body=$6, word_count=$7,
             seconds_used=$8, timer_minutes=$9, over_time=$10, status='submitted', submitted_at=now(), updated_at=now()
           where id=$1 and student_id=$2 and status='draft' returning ${SUB_COLS}`,
          [
            submissionId, studentId, i.promptId, i.promptTitle, i.promptText, i.body, i.wordCount,
            i.secondsUsed, i.timerMinutes, i.overTime,
          ],
        ),
        toSub,
      );
    },
    async getSubmission(id) {
      return one(await q(`select ${SUB_COLS} from ielts_submissions where id = $1`, [id]), toSub);
    },
    async listSubmissionsForStudent(studentId) {
      return (
        await q(`select ${SUB_COLS} from ielts_submissions where student_id=$1 order by created_at desc`, [studentId])
      ).map(toSub);
    },
    async listQueue() {
      const rows = await q(
        `select s.id, s.student_id, s.task, s.prompt_id, s.prompt_title, s.prompt_text, s.body, s.word_count,
           s.seconds_used, s.timer_minutes, s.over_time, s.status, s.created_at::text as created_at,
           s.updated_at::text as updated_at, s.submitted_at::text as submitted_at, st.name as student_name, st.track
         from ielts_submissions s join ielts_students st on st.id = s.student_id
         where s.status = 'submitted' order by s.submitted_at asc`,
      );
      return rows.map((r) => ({ ...toSub(r), studentName: String(r.student_name), track: r.track as Student["track"] }));
    },

    async getFeedback(submissionId) {
      return one(await q(`select ${FB_COLS} from ielts_feedback where submission_id = $1`, [submissionId]), toFeedback);
    },
    async saveFeedback(i, returnNow) {
      const rows = await q(
        `insert into ielts_feedback (id, submission_id, task_score, coherence_score, lexical_score, grammar_score,
           task_comment, coherence_comment, lexical_comment, grammar_comment, comments, band_estimate, tags, returned_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::text[], case when $14::boolean then now() else null end)
         on conflict (submission_id) do update set
           task_score=excluded.task_score, coherence_score=excluded.coherence_score,
           lexical_score=excluded.lexical_score, grammar_score=excluded.grammar_score,
           task_comment=excluded.task_comment, coherence_comment=excluded.coherence_comment,
           lexical_comment=excluded.lexical_comment, grammar_comment=excluded.grammar_comment,
           comments=excluded.comments, band_estimate=excluded.band_estimate, tags=excluded.tags,
           returned_at = case when $14::boolean then now() else ielts_feedback.returned_at end, updated_at=now()
         returning ${FB_COLS}`,
        [
          newId(), i.submissionId, i.taskScore, i.coherenceScore, i.lexicalScore, i.grammarScore, i.taskComment,
          i.coherenceComment, i.lexicalComment, i.grammarComment, i.comments, i.bandEstimate, i.tags, returnNow,
        ],
      );
      if (returnNow) await q(`update ielts_submissions set status='returned' where id=$1`, [i.submissionId]);
      return toFeedback(rows[0]);
    },

    async addAttempt(i) {
      const rows = await q(
        `insert into ielts_attempts (id, student_id, level, breakdown) values ($1,$2,$3,$4::jsonb)
         returning id, student_id, level, breakdown, taken_at::text as taken_at`,
        [newId(), i.studentId, i.level, JSON.stringify(i.breakdown)],
      );
      return toAttempt(rows[0]);
    },
    async listAttempts(studentId) {
      return (
        await q(
          `select id, student_id, level, breakdown, taken_at::text as taken_at from ielts_attempts
           where student_id = $1 order by taken_at desc`,
          [studentId],
        )
      ).map(toAttempt);
    },
    async setPlacement(studentId, level) {
      await q(`update ielts_students set placement_level=$2, placement_at=now() where id=$1`, [studentId, level]);
    },

    async recordDrill(studentId, itemId, correct) {
      const rows = await q(
        `insert into ielts_drill_progress (id, student_id, item_id, correct) values ($1,$2,$3,$4)
         returning id, student_id, item_id, correct, answered_at::text as answered_at`,
        [newId(), studentId, itemId, correct],
      );
      return toDrill(rows[0]);
    },
    async listDrill(studentId) {
      return (
        await q(
          `select id, student_id, item_id, correct, answered_at::text as answered_at from ielts_drill_progress
           where student_id = $1 order by answered_at asc`,
          [studentId],
        )
      ).map(toDrill);
    },

    async addContact(payload) {
      const rows = await q(
        `insert into contact_messages (id, payload) values ($1,$2::jsonb) returning id, payload, created_at::text as created_at`,
        [newId(), JSON.stringify(payload)],
      );
      return toContact(rows[0]);
    },
    async listContacts() {
      return (
        await q(`select id, payload, created_at::text as created_at from contact_messages order by created_at desc limit 200`)
      ).map(toContact);
    },
  };
}

const parseJson = (v: unknown) => (typeof v === "string" ? JSON.parse(v) : v);
const toAttempt = (r: Row): PlacementAttempt => ({
  id: String(r.id),
  studentId: str(r.student_id),
  level: String(r.level),
  breakdown: parseJson(r.breakdown) as PlacementAttempt["breakdown"],
  takenAt: String(iso(r.taken_at)),
});
const toDrill = (r: Row): DrillAnswer => ({
  id: String(r.id),
  studentId: String(r.student_id),
  itemId: String(r.item_id),
  correct: Boolean(r.correct),
  answeredAt: String(iso(r.answered_at)),
});
const toContact = (r: Row): ContactMessage => ({
  id: String(r.id),
  payload: parseJson(r.payload) as Record<string, unknown>,
  createdAt: String(iso(r.created_at)),
});
