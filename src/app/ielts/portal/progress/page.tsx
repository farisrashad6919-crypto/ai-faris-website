import Link from "next/link";

import { BandChart } from "@/features/ielts/components/band-chart";
import { Badge, PageTitle, Panel, SectionTitle, formatDate } from "@/features/ielts/components/ui";
import { CRITERIA, bandLabel, type Rubric } from "@/features/ielts/marking/criteria";
import { portalStudent } from "@/features/ielts/supabase";

type Mark = {
  id: string;
  writing_id: string | null;
  rubric: Rubric;
  assessed_at: string;
  band_half_steps: number;
  criterion_1: number;
  criterion_2: number;
  criterion_3: number;
  criterion_4: number;
};

function delta(from: number, to: number): string {
  const difference = Math.round((to - from) * 2) / 2;
  if (difference === 0) return "no change";
  return `${difference > 0 ? "+" : ""}${difference.toFixed(1)}`;
}

export default async function Progress() {
  const access = await portalStudent();
  if (access.state !== "ready") {
    return <PageTitle eyebrow="Your progress" title="Not available">Sign in again to see your progress.</PageTitle>;
  }

  const { data: markData, error } = await access.client
    .from("ielts_assessments")
    .select("id,writing_id,rubric,assessed_at,band_half_steps,criterion_1,criterion_2,criterion_3,criterion_4")
    .eq("student_id", access.accountId)
    .not("published_at", "is", null)
    .order("assessed_at", { ascending: true });

  const marks = (markData ?? []) as Mark[];
  const target = access.student.target_half_steps ? access.student.target_half_steps / 2 : null;

  const tasks = new Map<string, string>();
  const writingIds = marks.map((mark) => mark.writing_id).filter((id): id is string => !!id);
  if (writingIds.length) {
    const { data: writing } = await access.client.from("ielts_writing").select("id,task").in("id", writingIds);
    for (const row of writing ?? []) tasks.set(row.id, row.task);
  }

  const byRubric = (["writing", "speaking"] as Rubric[])
    .map((rubric) => ({ rubric, marks: marks.filter((mark) => mark.rubric === rubric) }))
    .filter((group) => group.marks.length > 0);

  return (
    <>
      <Link className="button-tertiary mb-3" href="/ielts/portal">
        My student page
      </Link>
      <PageTitle eyebrow="Your progress" title="Bands over time">
        Every released mark, criterion by criterion. Your target is the dashed line.
      </PageTitle>

      {error ? <p role="alert">Your marks could not be loaded. Try again later.</p> : null}

      {!marks.length ? (
        <Panel>
          <p className="muted-copy">
            No marks yet. When Faris marks your first answer it appears here with the four criteria, and this page fills in as you go.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className="button-primary" href="/ielts/portal/write?task=task2">Write Task 2</Link>
            <Link className="button-secondary" href="/ielts/portal/write?task=task1">Write Task 1</Link>
          </div>
        </Panel>
      ) : null}

      {byRubric.map(({ rubric, marks: group }) => {
        const overall = group.map((mark) => mark.band_half_steps / 2);
        const latest = overall[overall.length - 1];
        return (
          <div className="mb-5 grid gap-4" key={rubric}>
            <Panel>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Overall · {rubric === "writing" ? "Writing" : "Speaking"}</p>
                  <p className="font-display text-4xl text-primary">{latest.toFixed(1)}</p>
                  <p className="mt-1 text-sm text-secondary">
                    {delta(overall[0], latest)} since your first mark · {group.length} marked {group.length === 1 ? "answer" : "answers"}
                  </p>
                </div>
                <div className="text-right text-sm">
                  {target !== null ? (
                    <p className="font-semibold text-primary">
                      Target {target.toFixed(1)}
                      <span className="block text-xs font-normal text-secondary">
                        {latest >= target ? "reached" : `${(target - latest).toFixed(1)} to go`}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs text-secondary">
                      <Link className="underline" href="/ielts/portal">Set a target</Link>
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 text-primary">
                <BandChart label="Overall band" target={target} values={overall} />
              </div>
            </Panel>

            <Panel>
              <SectionTitle>By criterion</SectionTitle>
              <ul className="grid gap-3">
                {CRITERIA[rubric].map((criterion, index) => {
                  const series = group.map((mark) => [mark.criterion_1, mark.criterion_2, mark.criterion_3, mark.criterion_4][index] / 2);
                  const newest = series[series.length - 1];
                  return (
                    <li className="grid gap-1 border-b border-primary/10 pb-3 last:border-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_240px] sm:items-center sm:gap-4" key={criterion.name}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 sm:justify-start sm:gap-3">
                        <span className="text-sm font-semibold text-primary">{criterion.name}</span>
                        <span className="text-sm text-secondary">
                          <strong className="text-primary">{newest.toFixed(1)}</strong> · {delta(series[0], newest)}
                        </span>
                      </div>
                      <div className="text-primary">
                        <BandChart label={criterion.name} target={target} values={series} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel>
              <SectionTitle>Every mark</SectionTitle>
              <ul className="grid gap-1">
                {[...group].reverse().map((mark) => (
                  <li key={mark.id}>
                    <Link className="flex flex-wrap items-center justify-between gap-2 rounded-md px-1 py-2 hover:bg-accent-mist/40" href={`/ielts/portal/marks/${mark.id}`}>
                      <span className="text-sm text-primary">
                        {formatDate(mark.assessed_at)}
                        {mark.writing_id ? ` · ${tasks.get(mark.writing_id) === "task1" ? "Task 1" : "Task 2"}` : ""}
                      </span>
                      <Badge>{bandLabel(mark.band_half_steps)}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        );
      })}
    </>
  );
}
