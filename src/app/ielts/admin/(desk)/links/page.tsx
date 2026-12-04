import { createLinkAction, deleteLinkAction } from "@/features/ielts/admin-actions";
import { Badge, Flash, Label, PageTitle, Panel, SectionTitle, first, formatDate } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";

export const metadata = { title: "Link hub" };

export default async function LinkHub({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const store = getStore();
  const [links, students] = await Promise.all([store.listLinks(), store.listStudents()]);
  const name = new Map(students.map((s) => [s.id, s.name]));
  return (
    <>
      <PageTitle eyebrow="Teacher desk" title="Link hub">Paste a link, add a note, and give it to one student or everyone. Students tick links off as they finish.</PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Panel>
          <SectionTitle>Add a link</SectionTitle>
          <form action={createLinkAction} className="flex flex-col gap-4">
            <div><Label htmlFor="url">Link</Label><input className="premium-input" id="url" inputMode="url" name="url" placeholder="https://" required type="url" /></div>
            <div><Label htmlFor="title">Title</Label><input className="premium-input" id="title" maxLength={160} name="title" required /></div>
            <div><Label htmlFor="note">Note for the student</Label><textarea className="premium-input min-h-20" id="note" maxLength={600} name="note" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="studentId">Give to</Label>
                <select className="premium-input" id="studentId" name="studentId">
                  <option value="all">All students</option>
                  {students.filter((s) => !s.archived).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div><Label htmlFor="dueDate">Due (optional)</Label><input className="premium-input" id="dueDate" name="dueDate" type="date" /></div>
            </div>
            <div><button className="button-primary" type="submit">Add link</button></div>
          </form>
        </Panel>
        <Panel>
          <SectionTitle>All links ({links.length})</SectionTitle>
          {links.length === 0 ? <p className="muted-copy text-base">No links yet.</p> : (
            <ul className="flex flex-col gap-3">
              {links.map((l) => (
                <li className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 p-3" key={l.id}>
                  <a className="break-words font-semibold text-primary underline decoration-accent-blue/40 underline-offset-4" href={l.url} rel="noopener noreferrer" target="_blank">{l.title}</a>
                  {l.note ? <p className="muted-copy mt-1 text-sm">{l.note}</p> : null}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex flex-wrap gap-2">
                      <Badge tone={l.studentId ? "blue" : "grey"}>{l.studentId ? (name.get(l.studentId) ?? "Student") : "All students"}</Badge>
                      {l.dueDate ? <Badge tone="red">Due {formatDate(l.dueDate)}</Badge> : null}
                    </span>
                    <form action={deleteLinkAction}><input name="id" type="hidden" value={l.id} /><button className="button-tertiary text-xs" type="submit">Remove</button></form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
