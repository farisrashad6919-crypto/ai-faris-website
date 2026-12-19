import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { Badge, PageTitle, Panel, formatDate, trackLabel } from "@/features/ielts/components/ui";
import { MarkingForm } from "@/features/ielts/components/marking-form";
import { isBlankAnswer } from "@/features/ielts/marking/criteria";
import { portalTutor } from "@/features/ielts/supabase";

const MARK_COLUMNS =
  "id,published_at,revised_at,criterion_1,criterion_2,criterion_3,criterion_4,reason_1,reason_2,reason_3,reason_4,band_half_steps";

export default async function MarkSubmission({ params }: { params: Promise<{ writingId: string }> }) {
  const access = await portalTutor();
  if (access.state !== "ready") {
    return (
      <PageTitle eyebrow="Marking" title="Not available">
        This page is for Faris.
      </PageTitle>
    );
  }

  const { writingId } = await params;
  if (!z.uuid().safeParse(writingId).success) notFound();

  const { data: writing } = await access.client
    .from("ielts_writing")
    .select("id,student_id,task,track,prompt_text,body,word_count,seconds_used,submitted_at")
    .eq("id", writingId)
    .maybeSingle();
  if (!writing) notFound();

  const [{ data: student }, { data: mark }, { data: previous }] = await Promise.all([
    access.client.from("ielts_students").select("display_name").eq("account_id", writing.student_id).maybeSingle(),
    access.client.from("ielts_assessments").select(MARK_COLUMNS).eq("writing_id", writing.id).maybeSingle(),
    access.client
      .from("ielts_assessments")
      .select("criterion_1,criterion_2,criterion_3,criterion_4")
      .eq("student_id", writing.student_id)
      .not("published_at", "is", null)
      .neq("writing_id", writing.id)
      .order("assessed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const bands = mark
    ? [mark.criterion_1, mark.criterion_2, mark.criterion_3, mark.criterion_4]
    : [null, null, null, null];
  const reasons = mark ? [mark.reason_1, mark.reason_2, mark.reason_3, mark.reason_4] : ["", "", "", ""];
  const previousBands = previous
    ? [previous.criterion_1, previous.criterion_2, previous.criterion_3, previous.criterion_4]
    : [null, null, null, null];
  const minutes = Math.round(writing.seconds_used / 60);

  return (
    <>
      <Link className="button-tertiary mb-3" href="/ielts/tutor">
        Marking queue
      </Link>
      <PageTitle eyebrow="Marking" title={student?.display_name ?? "Student"}>
        <span className="flex flex-wrap items-center gap-2">
          <Badge>{writing.task === "task1" ? "Task 1" : "Task 2"}</Badge>
          <Badge tone="grey">{trackLabel(writing.track)}</Badge>
          {mark?.published_at ? <Badge tone="red">Released</Badge> : null}
          <span>
            {writing.word_count} words · {minutes} min · sent {formatDate(writing.submitted_at)}
          </span>
        </span>
      </PageTitle>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <Panel className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <p className="eyebrow mb-2">Question</p>
          <p className="mb-5 whitespace-pre-wrap text-sm leading-6 text-secondary">{writing.prompt_text}</p>
          <p className="eyebrow mb-2">Answer</p>
          <div className="whitespace-pre-wrap text-[0.95rem] leading-7 text-primary">{writing.body}</div>
          {isBlankAnswer(writing.word_count) ? (
            <p className="mt-4 text-sm font-semibold text-tertiary">Under 21 words: the stored mark is 1.0 whatever the criteria say.</p>
          ) : null}
        </Panel>

        <div>
          <p className="eyebrow mb-2">{mark?.published_at ? "Correct the released mark" : "Your mark"}</p>
          {mark?.published_at ? (
            <p className="muted-copy mb-3 text-sm">
              Released {formatDate(mark.published_at)}. A change is saved with its previous values and the student sees the new mark.
            </p>
          ) : null}
          <MarkingForm
            initial={{ bands, reasons }}
            previous={previousBands}
            task={writing.task}
            published={!!mark?.published_at}
            wordCount={writing.word_count}
            writingId={writing.id}
          />
        </div>
      </div>
    </>
  );
}
