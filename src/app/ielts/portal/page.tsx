import Link from "next/link";

import { Badge, PageTitle, Panel, SectionTitle, daysUntil, formatDate } from "@/features/ielts/components/ui";
import { bandLabel } from "@/features/ielts/marking/criteria";
import { signOut } from "@/features/ielts/student-actions";
import { portalStudent } from "@/features/ielts/supabase";

export default async function Portal() {
  const access = await portalStudent();
  if (access.state !== "ready") {
    return (
      <PageTitle eyebrow="Student area" title={access.state === "offline" ? "Try again later" : "Your account is not ready"}>
        {access.state === "offline" ? "The student area is not open right now." : "Ask Faris to add you to the student area."}
      </PageTitle>
    );
  }

  const [{ data: answers, error: answersError }, { data: marks }] = await Promise.all([
    access.client.from("ielts_writing").select("id,task,word_count,submitted_at")
      .eq("student_id", access.accountId).order("submitted_at", { ascending: false }).limit(20),
    access.client.from("ielts_assessments").select("id,writing_id,band_half_steps,published_at,assessed_at")
      .eq("student_id", access.accountId).not("published_at", "is", null).order("assessed_at", { ascending: false }),
  ]);

  const markByWriting = new Map<string, { id: string; band_half_steps: number }>();
  for (const mark of marks ?? []) if (mark.writing_id) markByWriting.set(mark.writing_id, mark);
  const waiting = (answers ?? []).filter((answer) => !markByWriting.has(answer.id));
  const days = daysUntil(access.student.exam_date);

  return (
    <>
      <PageTitle eyebrow="Student area" title={`Hi, ${access.student.display_name}`}>
        {access.student.track === "academic" ? "Academic" : "General Training"} IELTS
        {access.student.target_half_steps ? ` · Target ${bandLabel(access.student.target_half_steps)}` : ""}
        {access.student.exam_date ? ` · Exam ${formatDate(access.student.exam_date)}${days !== null && days >= 0 ? ` (${days} days)` : ""}` : ""}
      </PageTitle>

      <div className="grid gap-4">
        <Panel>
          <SectionTitle>Write an answer</SectionTitle>
          <div className="flex flex-wrap gap-3">
            <Link className="button-primary" href="/ielts/portal/write?task=task2">Task 2</Link>
            <Link className="button-secondary" href="/ielts/portal/write?task=task1">Task 1</Link>
            <Link className="button-tertiary" href="/ielts/portal/progress">My progress</Link>
          </div>
        </Panel>

        <Panel>
          <SectionTitle>Your marks</SectionTitle>
          {answersError ? <p>We could not load your answers. Try again later.</p> : null}
          {marks?.length ? (
            <ul className="grid gap-1">
              {marks.map((mark) => (
                <li key={mark.id}>
                  <Link className="flex flex-wrap items-center justify-between gap-2 rounded-md px-1 py-2 hover:bg-accent-mist/40" href={`/ielts/portal/marks/${mark.id}`}>
                    <span className="text-sm text-primary">Marked {formatDate(mark.published_at)}</span>
                    <Badge>{bandLabel(mark.band_half_steps)}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">No marks yet. Your first mark appears here with the four criteria and what to work on.</p>
          )}
        </Panel>

        <Panel>
          <SectionTitle>Waiting for Faris</SectionTitle>
          {waiting.length ? (
            <ul className="list-inside list-disc text-sm text-secondary">
              {waiting.map((answer) => (
                <li key={answer.id}>
                  {answer.task === "task1" ? "Task 1" : "Task 2"} · {answer.word_count} words · sent {formatDate(answer.submitted_at)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">Nothing waiting.</p>
          )}
        </Panel>

        <form action={signOut}>
          <button className="button-secondary">Sign out</button>
        </form>
      </div>
    </>
  );
}
