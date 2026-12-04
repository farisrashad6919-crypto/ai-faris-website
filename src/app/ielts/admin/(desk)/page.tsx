import Link from "next/link";

import { createStudentAction } from "@/features/ielts/admin-actions";
import { StudentFields } from "@/features/ielts/components/forms";
import { Badge, Flash, PageTitle, Panel, SectionTitle, first, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";

export const metadata = { title: "Students" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const store = getStore();
  const [students, queue] = await Promise.all([store.listStudents(), store.listQueue()]);
  return (
    <>
      <PageTitle eyebrow="Teacher desk" title="Students" />
      <Flash error={first(sp.error)} ok={first(sp.ok)} />

      <Panel className="mb-5">
        <SectionTitle>Waiting to be marked ({queue.length})</SectionTitle>
        {queue.length === 0 ? (
          <p className="muted-copy text-base">Nothing waiting.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {queue.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link className="flex items-center justify-between gap-3 rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2.5 text-sm font-semibold text-primary" href={`/ielts/admin/review/${s.id}`}>
                  <span className="min-w-0 truncate">{s.studentName} · {s.task === "task1" ? "Task 1" : "Task 2"} · {s.wordCount} words</span>
                  {s.overTime ? <Badge tone="red">Over time</Badge> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {queue.length > 0 ? <Link className="button-tertiary mt-3" href="/ielts/admin/review">Open marking queue</Link> : null}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel>
          <SectionTitle>All students ({students.filter((s) => !s.archived).length})</SectionTitle>
          {students.length === 0 ? (
            <p className="muted-copy text-base">No students yet. Add the first one.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {students.map((s) => (
                <li key={s.id}>
                  <Link className="flex items-center justify-between gap-3 rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2.5" href={`/ielts/admin/students/${s.id}`}>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-primary">{s.name}</span>
                      <span className="muted-copy block text-xs">
                        {trackLabel(s.track)}{s.placementLevel ? ` · ${s.placementLevel}` : ""}{s.targetBand ? ` · target ${s.targetBand}` : ""}{s.examDate ? ` · exam ${formatDate(s.examDate)}` : ""}
                      </span>
                    </span>
                    {s.archived ? <Badge tone="grey">Archived</Badge> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <SectionTitle>Add a student</SectionTitle>
          <form action={createStudentAction} className="flex flex-col gap-4">
            <StudentFields />
            <div><button className="button-primary" type="submit">Add and get their link</button></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
