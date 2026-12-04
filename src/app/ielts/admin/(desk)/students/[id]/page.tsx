import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { archiveStudentAction, rotateTokenAction, setPlacementManuallyAction, updateStudentAction } from "@/features/ielts/admin-actions";
import { CopyButton } from "@/features/ielts/components/copy-button";
import { StudentFields } from "@/features/ielts/components/forms";
import { Badge, Flash, Label, PageTitle, Panel, SectionTitle, first, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { progressSummary } from "@/features/ielts/practice/select";
import { getStore } from "@/features/ielts/store";
import { cefrLevels } from "@/features/ielts/types";

export const metadata = { title: "Student" };

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function StudentAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const store = getStore();
  const student = await store.getStudent(id);
  if (!student) notFound();
  const [attempts, submissions, drills] = await Promise.all([store.listAttempts(id), store.listSubmissionsForStudent(id), store.listDrill(id)]);
  const url = `${await origin()}/ielts/s/${student.token}`;
  const practice = progressSummary(drills);

  return (
    <>
      <PageTitle eyebrow={trackLabel(student.track)} title={student.name}>
        {student.archived ? <Badge tone="grey">Archived: their link is switched off</Badge> : null}
      </PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />

      <Panel className="mb-5">
        <SectionTitle>Private link</SectionTitle>
        <p className="muted-copy mb-3 text-sm leading-6">Send this to the student. Anyone with it can open this student&apos;s page, so share it only with them.</p>
        <p className="mb-3 break-all rounded-md bg-surface-container-lowest/80 p-3 font-mono text-sm" data-testid="student-link">{url}</p>
        <div className="flex flex-wrap gap-3">
          <CopyButton value={url} />
          <Link className="button-secondary" href={`/ielts/s/${student.token}`} target="_blank">Open as student</Link>
          <form action={rotateTokenAction}>
            <input name="id" type="hidden" value={student.id} />
            <button className="button-secondary" type="submit">Make a new link (old one stops)</button>
          </form>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <SectionTitle>Details</SectionTitle>
          <form action={updateStudentAction} className="flex flex-col gap-4">
            <input name="id" type="hidden" value={student.id} />
            <StudentFields defaults={student} />
            <div><button className="button-primary" type="submit">Save</button></div>
          </form>
          <form action={archiveStudentAction} className="mt-4">
            <input name="id" type="hidden" value={student.id} />
            <input name="archive" type="hidden" value={student.archived ? "0" : "1"} />
            <button className="button-tertiary" type="submit">{student.archived ? "Restore student" : "Archive student and switch off their link"}</button>
          </form>
        </Panel>

        <div className="flex flex-col gap-5">
          <Panel>
            <SectionTitle>Placement</SectionTitle>
            <p className="mb-3 text-base">
              {student.placementLevel ? <><strong className="text-primary">{student.placementLevel}</strong> <span className="muted-copy">on {formatDate(student.placementAt)}</span></> : <span className="muted-copy">Not taken yet.</span>}
            </p>
            {attempts.length > 0 ? (
              <ul className="mb-4 flex flex-col gap-2 text-sm">
                {attempts.map((a) => (
                  <li className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2" key={a.id}>
                    <span className="font-semibold text-primary">{a.level}</span> <span className="muted-copy">· {formatDate(a.takenAt)} · {a.breakdown.map((b) => `${b.level} ${b.correct}/${b.asked}`).join(", ")}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <form action={setPlacementManuallyAction} className="flex items-end gap-3">
              <input name="id" type="hidden" value={student.id} />
              <div>
                <Label htmlFor="level">Set the level by hand</Label>
                <select className="premium-input" id="level" name="level">
                  {["Pre-A1", ...cefrLevels].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <button className="button-secondary" type="submit">Set</button>
            </form>
          </Panel>

          <Panel>
            <SectionTitle>Writing history</SectionTitle>
            {submissions.length === 0 ? <p className="muted-copy text-base">Nothing yet.</p> : (
              <ul className="flex flex-col gap-2">
                {submissions.map((s) => (
                  <li key={s.id}>
                    <Link className="flex items-center justify-between gap-3 rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-3 py-2 text-sm" href={s.status === "draft" ? "#" : `/ielts/admin/review/${s.id}`}>
                      <span className="min-w-0 truncate font-semibold text-primary">{s.task === "task1" ? "Task 1" : "Task 2"}: {s.promptTitle || "Free writing"}</span>
                      <Badge tone={s.status === "returned" ? "blue" : s.status === "submitted" ? "red" : "grey"}>{s.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <SectionTitle>Practice</SectionTitle>
            <p className="muted-copy text-base">{practice.answered} answers · {practice.itemsMastered} of {practice.itemsAttempted} attempted items correct on the latest try.</p>
            {student.lastSeenAt ? <p className="muted-copy mt-2 text-sm">Last opened their page {formatDate(student.lastSeenAt)}.</p> : null}
          </Panel>
        </div>
      </div>
    </>
  );
}
