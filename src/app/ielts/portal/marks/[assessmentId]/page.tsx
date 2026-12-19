import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { Badge, PageTitle, Panel, SectionTitle, formatDate } from "@/features/ielts/components/ui";
import { bandLabel, criterionName } from "@/features/ielts/marking/criteria";
import { portalStudent } from "@/features/ielts/supabase";

const MARK_COLUMNS =
  "id,writing_id,rubric,published_at,revised_at,assessed_at,criterion_1,criterion_2,criterion_3,criterion_4,reason_1,reason_2,reason_3,reason_4,band_half_steps";

export default async function MarkDetail({ params }: { params: Promise<{ assessmentId: string }> }) {
  const access = await portalStudent();
  if (access.state !== "ready") {
    return <PageTitle eyebrow="Your marks" title="Not available">Sign in again to see this page.</PageTitle>;
  }

  const { assessmentId } = await params;
  if (!z.uuid().safeParse(assessmentId).success) notFound();

  const { data: mark } = await access.client
    .from("ielts_assessments")
    .select(MARK_COLUMNS)
    .eq("id", assessmentId)
    .maybeSingle();
  if (!mark) notFound();

  const { data: essay } = mark.writing_id
    ? await access.client.from("ielts_writing").select("task,prompt_text,body,word_count").eq("id", mark.writing_id).maybeSingle()
    : { data: null };

  const bands = [mark.criterion_1, mark.criterion_2, mark.criterion_3, mark.criterion_4];
  const reasons = [mark.reason_1, mark.reason_2, mark.reason_3, mark.reason_4];

  return (
    <>
      <Link className="button-tertiary mb-3" href="/ielts/portal/progress">
        My progress
      </Link>
      <PageTitle eyebrow={`Marked ${formatDate(mark.published_at)}`} title={`Band ${bandLabel(mark.band_half_steps)}`}>
        {essay ? `${essay.task === "task1" ? "Task 1" : "Task 2"} · ${essay.word_count} words` : "Speaking"}
        {mark.revised_at ? ` · Faris updated this mark on ${formatDate(mark.revised_at)}` : ""}
      </PageTitle>

      <div className="grid gap-4">
        <Panel>
          <SectionTitle>Your four criteria</SectionTitle>
          <ul className="grid gap-3">
            {bands.map((band, index) => (
              <li className="border-b border-primary/10 pb-3 last:border-0 last:pb-0" key={index}>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-primary">{criterionName(mark.rubric, index, essay?.task)}</span>
                  <Badge>{bandLabel(band)}</Badge>
                </div>
                <p className="text-sm leading-6 text-secondary">{reasons[index]}</p>
              </li>
            ))}
          </ul>
          <p className="muted-copy mt-4 text-xs">
            Each criterion is marked separately out of 9. The band above is the mean of the four, rounded to the nearest half band.
          </p>
        </Panel>

        {essay ? (
          <Panel>
            <SectionTitle>What you wrote</SectionTitle>
            <p className="eyebrow mb-2">Question</p>
            <p className="mb-4 whitespace-pre-wrap text-sm leading-6 text-secondary">{essay.prompt_text}</p>
            <p className="eyebrow mb-2">Your answer</p>
            <div className="whitespace-pre-wrap text-[0.95rem] leading-7 text-primary">{essay.body}</div>
          </Panel>
        ) : null}

        <p className="muted-copy text-sm">
          Next: <Link className="underline" href="/ielts/portal/progress">see this against your earlier marks</Link>.
        </p>
      </div>
    </>
  );
}
