import Link from "next/link";

import { Badge, PageTitle, Panel, formatDate } from "@/features/ielts/components/ui";
import { getStudentOr404 } from "@/features/ielts/student-session";
import { getStore } from "@/features/ielts/store";
import { TASK_LIMITS } from "@/features/ielts/writing/prompts";

export const metadata = { title: "Feedback" };

export default async function FeedbackList({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const student = await getStudentOr404(token);
  const store = getStore();
  const submissions = (await store.listSubmissionsForStudent(student.id)).filter((s) => s.status !== "draft");
  const bands = new Map<string, number | null>();
  await Promise.all(
    submissions.filter((s) => s.status === "returned").map(async (s) => bands.set(s.id, (await store.getFeedback(s.id))?.bandEstimate ?? null)),
  );
  return (
    <>
      <PageTitle eyebrow="History" title="My writing and feedback" />
      {submissions.length === 0 ? (
        <Panel><p className="muted-copy text-base">Nothing submitted yet. <Link className="font-semibold text-primary underline" href={`/ielts/s/${token}/write`}>Start writing</Link>.</p></Panel>
      ) : (
        <ul className="flex flex-col gap-3">
          {submissions.map((s) => (
            <li key={s.id}>
              <Panel as="div" className="!p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-primary">{TASK_LIMITS[s.task].label}: {s.promptTitle || "Free writing"}</p>
                  {s.status === "returned" ? <Badge>{bands.get(s.id) != null ? `Band ${bands.get(s.id)}` : "Marked"}</Badge> : <Badge tone="grey">Waiting</Badge>}
                </div>
                <p className="muted-copy mt-1 text-sm">{formatDate(s.submittedAt)} · {s.wordCount} words</p>
                {s.status === "returned" ? <Link className="button-tertiary mt-2" href={`/ielts/s/${token}/feedback/${s.id}`}>Read feedback</Link> : null}
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
