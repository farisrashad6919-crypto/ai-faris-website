import Link from "next/link";

import { Badge, Panel, PageTitle, SectionTitle, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { bandLabel, waitedFor } from "@/features/ielts/marking/criteria";
import { portalTutor } from "@/features/ielts/supabase";

type QueueRow = {
  writing_id: string;
  student_id: string;
  display_name: string;
  task: "task1" | "task2";
  track: string;
  word_count: number;
  submitted_at: string;
  has_draft: boolean;
};

export default async function TutorQueue({ searchParams }: { searchParams: Promise<{ released?: string }> }) {
  const access = await portalTutor();
  if (access.state !== "ready") {
    return (
      <PageTitle eyebrow="Marking" title="Not available">
        This page is for Faris. <Link className="underline" href="/ielts/portal">Go to your student page</Link>.
      </PageTitle>
    );
  }

  const justReleased = (await searchParams).released === "1";
  const { data: queueData, error: queueError } = await access.client.rpc("ielts_tutor_queue");
  const queue = (queueData ?? []) as QueueRow[];

  const { data: released } = await access.client
    .from("ielts_assessments")
    .select("id,writing_id,student_id,band_half_steps,published_at,revised_at")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(8);

  const names = new Map<string, string>();
  const { data: students } = await access.client.from("ielts_students").select("account_id,display_name");
  for (const student of students ?? []) names.set(student.account_id, student.display_name);

  const waiting = queue.filter((row) => !row.has_draft);
  const drafts = queue.filter((row) => row.has_draft);

  return (
    <>
      <PageTitle eyebrow="Marking" title={waiting.length ? `${waiting.length} waiting` : "Nothing waiting"}>
        {queueError ? "The queue could not be loaded. Try again." : "Oldest first. Release a mark and the next one opens."}
      </PageTitle>

      {justReleased ? <p className="mb-4 rounded-md border border-accent-blue/30 bg-accent-pale-blue px-4 py-3 text-sm font-medium text-primary" role="status">Mark released. The student can see it now.</p> : null}

      <div className="grid gap-4">
        {waiting.length ? (
          <Panel>
            <SectionTitle>To mark</SectionTitle>
            <ul className="grid gap-2">
              {waiting.map((row) => (
                <li key={row.writing_id}>
                  <Link className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3" href={`/ielts/tutor/${row.writing_id}`}>
                    <span className="font-semibold text-primary">{row.display_name}</span>
                    <span className="text-sm text-secondary">
                      {row.task === "task1" ? "Task 1" : "Task 2"} · {row.word_count} words · {trackLabel(row.track)} · waiting {waitedFor(row.submitted_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        ) : (
          <Panel>
            <SectionTitle>To mark</SectionTitle>
            <p className="muted-copy">Nothing waiting. A student&rsquo;s answer lands here as soon as they send it.</p>
          </Panel>
        )}

        {drafts.length ? (
          <Panel>
            <SectionTitle>Drafts</SectionTitle>
            <ul className="grid gap-2">
              {drafts.map((row) => (
                <li key={row.writing_id}>
                  <Link className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3" href={`/ielts/tutor/${row.writing_id}`}>
                    <span className="font-semibold text-primary">{row.display_name}</span>
                    <span className="flex items-center gap-2 text-sm text-secondary">
                      <Badge tone="grey">Draft</Badge>
                      {row.task === "task1" ? "Task 1" : "Task 2"} · {row.word_count} words
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}

        <Panel>
          <SectionTitle>Released</SectionTitle>
          {released?.length ? (
            <ul className="grid gap-2">
              {released.map((mark) => (
                <li key={mark.id}>
                  <Link className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-1 py-2" href={`/ielts/tutor/${mark.writing_id}`}>
                    <span className="text-primary">{names.get(mark.student_id) ?? "Student"}</span>
                    <span className="text-sm text-secondary">
                      Band {bandLabel(mark.band_half_steps)} · {formatDate(mark.published_at)}
                      {mark.revised_at ? " · corrected" : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">No marks released yet.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
