import { createPromptAction, deletePromptAction } from "@/features/ielts/admin-actions";
import { Badge, Flash, Label, PageTitle, Panel, SectionTitle, first } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";
import { starterPrompts } from "@/features/ielts/writing/prompts";

export const metadata = { title: "Prompts" };

export default async function PromptsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const prompts = await getStore().listPrompts();
  return (
    <>
      <PageTitle eyebrow="Teacher desk" title="Writing prompts">Add your own Task 1 and Task 2 questions. Students see them next to the {starterPrompts.length} starter prompts. For a chart, paste the address of an image you host.</PageTitle>
      <Flash error={first(sp.error)} ok={first(sp.ok)} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <SectionTitle>Add a prompt</SectionTitle>
          <form action={createPromptAction} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label htmlFor="task">Task</Label><select className="premium-input" id="task" name="task"><option value="task1">Task 1</option><option value="task2">Task 2</option></select></div>
              <div><Label htmlFor="track">For</Label><select className="premium-input" id="track" name="track"><option value="both">Both tracks</option><option value="academic">Academic</option><option value="general">General Training</option></select></div>
            </div>
            <div><Label htmlFor="title">Title</Label><input className="premium-input" id="title" maxLength={160} name="title" required /></div>
            <div><Label htmlFor="text">Question text</Label><textarea className="premium-input min-h-32" id="text" name="text" required /></div>
            <div><Label htmlFor="imageUrl">Chart image address (optional)</Label><input className="premium-input" id="imageUrl" inputMode="url" name="imageUrl" placeholder="https://" /></div>
            <div><button className="button-primary" type="submit">Add prompt</button></div>
          </form>
        </Panel>
        <Panel>
          <SectionTitle>Your prompts ({prompts.length})</SectionTitle>
          {prompts.length === 0 ? <p className="muted-copy text-base">None yet.</p> : (
            <ul className="flex flex-col gap-3">
              {prompts.map((p) => (
                <li className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 p-3" key={p.id}>
                  <p className="font-semibold text-primary">{p.title}</p>
                  <p className="muted-copy mt-1 line-clamp-3 text-sm">{p.text}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="flex gap-2"><Badge>{p.task === "task1" ? "Task 1" : "Task 2"}</Badge><Badge tone="grey">{p.track ?? "both tracks"}</Badge></span>
                    <form action={deletePromptAction}><input name="id" type="hidden" value={p.id} /><button className="button-tertiary text-xs" type="submit">Remove</button></form>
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
