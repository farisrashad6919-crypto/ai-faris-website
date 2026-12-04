import Link from "next/link";

import { LinkChecklist } from "@/features/ielts/components/link-checklist";
import { Badge, Flash, Label, PageTitle, Panel, SectionTitle, daysUntil, first, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { progressSummary } from "@/features/ielts/practice/select";
import { getStudentOr404 } from "@/features/ielts/student-session";
import { updateGoalAction } from "@/features/ielts/student-actions";
import { getStore } from "@/features/ielts/store";
import { TASK_LIMITS } from "@/features/ielts/writing/prompts";

export const metadata = { title: "My page" };

export default async function StudentHome({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const sp = await searchParams;
  const student = await getStudentOr404(token);
  const store = getStore();
  const [links, done, submissions, drills] = await Promise.all([
    store.listLinksForStudent(student.id),
    store.listLinkDone(student.id),
    store.listSubmissionsForStudent(student.id),
    store.listDrill(student.id),
  ]);
  const base = `/ielts/s/${token}`;
  const returned = submissions.filter((s) => s.status === "returned");
  const waiting = submissions.filter((s) => s.status === "submitted");
  const days = daysUntil(student.examDate);
  const practice = progressSummary(drills);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageTitle eyebrow={trackLabel(student.track)} title={`Hi ${student.name.split(" ")[0]}`}>
        Everything for your IELTS preparation is here. Keep this link private.
      </PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />

      <div className="grid gap-5 md:grid-cols-2">
        <Panel>
          <SectionTitle>Your level</SectionTitle>
          {student.placementLevel ? (
            <>
              <p className="font-display text-5xl font-semibold text-primary">{student.placementLevel}</p>
              <p className="muted-copy mt-1 text-sm">Estimated grammar level. Practice is matched to it.</p>
              <Link className="button-tertiary mt-3" href={`${base}/placement`}>Retake the quiz</Link>
            </>
          ) : (
            <>
              <p className="muted-copy mb-4 text-base leading-7">Take the short level quiz so practice fits you.</p>
              <Link className="button-primary" href={`${base}/placement`}>Take the level quiz</Link>
            </>
          )}
        </Panel>

        <Panel>
          <SectionTitle>My goal</SectionTitle>
          <form action={updateGoalAction} className="flex flex-col gap-3">
            <input name="token" type="hidden" value={token} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="targetBand">Target band</Label>
                <input className="premium-input" defaultValue={student.targetBand ?? ""} id="targetBand" inputMode="decimal" max={9} min={1} name="targetBand" placeholder="7.0" step={0.5} type="number" />
              </div>
              <div>
                <Label htmlFor="examDate">Exam date</Label>
                <input className="premium-input" defaultValue={student.examDate ?? ""} id="examDate" name="examDate" type="date" />
              </div>
            </div>
            {days !== null ? (
              <p className="text-sm font-semibold text-primary">
                {days > 0 ? `${days} days to go` : days === 0 ? "Exam day is today" : "Exam date has passed"}
                <span className="muted-copy font-normal"> · {formatDate(student.examDate)}</span>
              </p>
            ) : null}
            <div><button className="button-secondary" type="submit">Save goal</button></div>
          </form>
        </Panel>
      </div>

      <Panel className="mt-5">
        <SectionTitle>From your teacher</SectionTitle>
        <LinkChecklist
          done={done}
          links={links.map((l) => ({ id: l.id, url: l.url, title: l.title, note: l.note, dueDate: l.dueDate, due: formatDate(l.dueDate), overdue: Boolean(l.dueDate && l.dueDate < today) }))}
          token={token}
        />
      </Panel>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Panel>
          <SectionTitle>Writing</SectionTitle>
          <p className="muted-copy mb-4 text-base leading-7">
            {student.track === "academic" ? "Task 1 is a chart, table or graph." : "Task 1 is a letter."} Task 2 is an essay.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="button-primary" href={`${base}/write?task=task1`}>{TASK_LIMITS.task1.label}</Link>
            <Link className="button-primary" href={`${base}/write?task=task2`}>{TASK_LIMITS.task2.label}</Link>
          </div>
          {waiting.length > 0 ? <p className="muted-copy mt-4 text-sm">{waiting.length} waiting to be marked.</p> : null}
        </Panel>

        <Panel>
          <SectionTitle>Feedback</SectionTitle>
          {returned.length === 0 ? (
            <p className="muted-copy text-base leading-7">Your marked writing will appear here.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {returned.slice(0, 3).map((s) => (
                <li key={s.id}>
                  <Link className="flex items-center justify-between gap-3 rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2.5 text-sm font-semibold text-primary" href={`${base}/feedback/${s.id}`}>
                    <span className="min-w-0 truncate">{TASK_LIMITS[s.task].label}: {s.promptTitle || "Free writing"}</span>
                    <Badge>Marked</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {returned.length > 0 ? <Link className="button-tertiary mt-3" href={`${base}/feedback`}>All feedback</Link> : null}
        </Panel>
      </div>

      <Panel className="mt-5">
        <SectionTitle>Practice</SectionTitle>
        <p className="muted-copy mb-4 text-base leading-7">
          Short sets of grammar, vocabulary and Task 1 drills{student.placementLevel ? ` around ${student.placementLevel}` : ""}.
          {practice.answered > 0 ? ` You have answered ${practice.answered} questions and got ${practice.itemsMastered} items right.` : ""}
        </p>
        <Link className="button-primary" href={`${base}/practice`}>Start practice</Link>
      </Panel>
    </>
  );
}
