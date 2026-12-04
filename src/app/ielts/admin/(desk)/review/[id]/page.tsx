import Link from "next/link";
import { notFound } from "next/navigation";

import { saveFeedbackAction } from "@/features/ielts/admin-actions";
import { Badge, Flash, Label, PageTitle, Panel, SectionTitle, first, formatDate } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";
import { criterionLabel, ieltsCriteria, weakSpotTags } from "@/features/ielts/types";

export const metadata = { title: "Mark writing" };

const SCORES = ["", ...Array.from({ length: 19 }, (_, i) => String(i / 2))];

export default async function ReviewDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const store = getStore();
  const submission = await store.getSubmission(id);
  if (!submission || submission.status === "draft") notFound();
  const [student, feedback, history] = await Promise.all([store.getStudent(submission.studentId), store.getFeedback(id), store.listSubmissionsForStudent(submission.studentId)]);
  const earlier = history.filter((s) => s.id !== id && s.status === "returned").slice(0, 3);
  const earlierFeedback = await Promise.all(earlier.map(async (s) => ({ s, f: await store.getFeedback(s.id) })));

  return (
    <>
      <PageTitle eyebrow={submission.task === "task1" ? "Task 1" : "Task 2"} title={`${student?.name ?? "Student"}: ${submission.promptTitle || "Free writing"}`}>
        {submission.wordCount} words · {Math.round(submission.secondsUsed / 60)} min used{submission.timerMinutes ? ` of ${submission.timerMinutes}` : ""} {submission.overTime ? <Badge tone="red">Over time</Badge> : null}
        {submission.status === "returned" ? <> <Badge>Returned {formatDate(feedback?.returnedAt ?? null)}</Badge></> : null}
      </PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          {submission.promptText ? <Panel><SectionTitle>Question</SectionTitle><p className="muted-copy whitespace-pre-wrap text-sm leading-6">{submission.promptText}</p></Panel> : null}
          <Panel>
            <SectionTitle>Student&apos;s writing</SectionTitle>
            <p className="whitespace-pre-wrap text-base leading-7" data-testid="submission-body">{submission.body}</p>
          </Panel>
          {earlierFeedback.length > 0 ? (
            <Panel>
              <SectionTitle>Earlier marks</SectionTitle>
              <ul className="flex flex-col gap-2 text-sm">
                {earlierFeedback.map(({ s, f }) => (
                  <li className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2" key={s.id}>
                    <Link className="font-semibold text-primary" href={`/ielts/admin/review/${s.id}`}>{s.task === "task1" ? "Task 1" : "Task 2"} · {formatDate(s.submittedAt)}</Link>
                    <span className="muted-copy"> · band {f?.bandEstimate ?? "-"}{f && f.tags.length ? ` · ${f.tags.join(", ")}` : ""}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <Panel>
          <SectionTitle>Marking</SectionTitle>
          <form action={saveFeedbackAction} className="flex flex-col gap-5">
            <input name="submissionId" type="hidden" value={submission.id} />
            {ieltsCriteria.map((c) => (
              <fieldset className="rounded-md border border-outline-variant/50 p-3" key={c.key}>
                <legend className="px-1 text-sm font-semibold text-primary">{criterionLabel(submission.task, c.key)}</legend>
                <div className="flex flex-col gap-2">
                  <select aria-label={`${criterionLabel(submission.task, c.key)} score`} className="premium-input !w-28" defaultValue={feedback?.[c.scoreKey] != null ? String(feedback[c.scoreKey]) : ""} name={c.scoreKey}>
                    {SCORES.map((v) => <option key={v} value={v}>{v === "" ? "Score" : v}</option>)}
                  </select>
                  <textarea aria-label={`${criterionLabel(submission.task, c.key)} comment`} className="premium-input min-h-16" defaultValue={feedback?.[c.commentKey] ?? ""} name={c.commentKey} placeholder="Comment" />
                </div>
              </fieldset>
            ))}
            <div>
              <Label htmlFor="bandEstimate">Overall band estimate</Label>
              <select className="premium-input !w-28" defaultValue={feedback?.bandEstimate != null ? String(feedback.bandEstimate) : ""} id="bandEstimate" name="bandEstimate">
                {SCORES.map((v) => <option key={v} value={v}>{v === "" ? "Band" : v}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="comments">Comments for the student</Label>
              <textarea className="premium-input min-h-32" defaultValue={feedback?.comments ?? ""} id="comments" name="comments" />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-primary">Weak-spot tags</legend>
              <div className="flex flex-wrap gap-2">
                {weakSpotTags.map((t) => (
                  <label className="flex items-center gap-1.5 rounded-sm border border-outline-variant/60 bg-surface-container-lowest/80 px-2.5 py-1.5 text-sm" key={t}>
                    <input className="accent-[#2d65de]" defaultChecked={feedback?.tags.includes(t)} name="tags" type="checkbox" value={t} />{t}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-3">
              <button className="button-primary" name="intent" type="submit" value="return">{submission.status === "returned" ? "Update and return again" : "Return to student"}</button>
              <button className="button-secondary" name="intent" type="submit" value="draft">Save draft</button>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
