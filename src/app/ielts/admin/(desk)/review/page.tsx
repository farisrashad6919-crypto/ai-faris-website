import Link from "next/link";

import { Badge, Flash, PageTitle, Panel, first, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";

export const metadata = { title: "Marking" };

export default async function ReviewQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const queue = await getStore().listQueue();
  return (
    <>
      <PageTitle eyebrow="Teacher desk" title="Marking queue">Oldest first.</PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />
      {queue.length === 0 ? <Panel><p className="muted-copy text-base">All caught up.</p></Panel> : (
        <ul className="flex flex-col gap-3">
          {queue.map((s) => (
            <li key={s.id}>
              <Link href={`/ielts/admin/review/${s.id}`}>
                <Panel as="div" className="!p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-primary">{s.studentName} · {s.task === "task1" ? "Task 1" : "Task 2"}</p>
                    <span className="flex gap-2">{s.overTime ? <Badge tone="red">Over time</Badge> : null}<Badge tone="grey">{trackLabel(s.track)}</Badge></span>
                  </div>
                  <p className="muted-copy mt-1 text-sm">{s.promptTitle || "Free writing"} · {s.wordCount} words · submitted {formatDate(s.submittedAt)}</p>
                </Panel>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
