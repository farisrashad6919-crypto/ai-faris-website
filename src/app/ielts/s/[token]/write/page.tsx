import Link from "next/link";

import { PageTitle, Panel, first, trackLabel } from "@/features/ielts/components/ui";
import { WritingBox } from "@/features/ielts/components/writing-box";
import { getStudentOr404 } from "@/features/ielts/student-session";
import { getStore } from "@/features/ielts/store";
import { TASK_LIMITS, promptsFor } from "@/features/ielts/writing/prompts";
import type { WritingTask } from "@/features/ielts/types";

export const metadata = { title: "Write" };

export default async function WritePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const sp = await searchParams;
  const student = await getStudentOr404(token);
  const base = `/ielts/s/${token}`;
  const taskParam = first(sp.task);

  if (taskParam !== "task1" && taskParam !== "task2") {
    return (
      <>
        <PageTitle eyebrow="Writing" title="Choose a task" />
        <div className="grid gap-5 md:grid-cols-2">
          {(["task1", "task2"] as const).map((t) => (
            <Panel key={t}>
              <h2 className="mb-2 text-xl font-semibold">{TASK_LIMITS[t].label}</h2>
              <p className="muted-copy mb-4 text-base leading-7">
                {t === "task1" ? (student.track === "academic" ? "Describe a chart, table or graph." : "Write a letter.") : "Write an essay."} At least {TASK_LIMITS[t].minWords} words in {TASK_LIMITS[t].timerMinutes} minutes.
              </p>
              <Link className="button-primary" href={`${base}/write?task=${t}`}>Open {TASK_LIMITS[t].label}</Link>
            </Panel>
          ))}
        </div>
      </>
    );
  }

  const task = taskParam as WritingTask;
  const store = getStore();
  const [custom, draft] = await Promise.all([store.listPrompts(), store.getDraft(student.id, task)]);
  const prompts = promptsFor(task, student.track, custom).map((p) => ({ id: p.id, title: p.title, text: p.text, imageUrl: p.imageUrl }));
  const limits = TASK_LIMITS[task];

  return (
    <>
      <PageTitle eyebrow={`${trackLabel(student.track)} · ${limits.label}`} title={limits.label === "Task 1" ? (student.track === "academic" ? "Task 1: describe the data" : "Task 1: write the letter") : "Task 2: write the essay"} />
      <WritingBox
        defaultTimer={limits.timerMinutes}
        draft={draft ? { promptId: draft.promptId, promptTitle: draft.promptTitle, promptText: draft.promptText, body: draft.body, secondsUsed: draft.secondsUsed, timerMinutes: draft.timerMinutes } : null}
        minWords={limits.minWords}
        prompts={prompts}
        task={task}
        token={token}
      />
    </>
  );
}
