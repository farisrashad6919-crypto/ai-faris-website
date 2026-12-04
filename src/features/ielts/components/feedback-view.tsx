import type { Feedback, Submission } from "../types";
import { criterionLabel, ieltsCriteria } from "../types";
import { Badge, Panel, SectionTitle } from "./ui";

export function FeedbackView({ submission, feedback }: { submission: Submission; feedback: Feedback }) {
  return (
    <div className="flex flex-col gap-5">
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Band estimate</p>
            <p className="font-display text-6xl font-semibold text-primary" data-testid="band-estimate">{feedback.bandEstimate ?? "-"}</p>
          </div>
          <p className="muted-copy max-w-xs text-sm">An estimate from your teacher, not an official score.</p>
        </div>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {ieltsCriteria.map((c) => {
            const score = feedback[c.scoreKey];
            const comment = feedback[c.commentKey];
            return (
              <div className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 p-3" key={c.key}>
                <dt className="flex items-center justify-between gap-2 text-sm font-semibold text-primary">
                  <span>{criterionLabel(submission.task, c.key)}</span>
                  <span>{score ?? "-"}</span>
                </dt>
                {comment ? <dd className="muted-copy mt-1 whitespace-pre-wrap text-sm leading-6">{comment}</dd> : null}
              </div>
            );
          })}
        </dl>
      </Panel>
      {feedback.comments ? (
        <Panel>
          <SectionTitle>Comments</SectionTitle>
          <p className="whitespace-pre-wrap text-base leading-7">{feedback.comments}</p>
        </Panel>
      ) : null}
      {feedback.tags.length > 0 ? (
        <Panel>
          <SectionTitle>Things to work on</SectionTitle>
          <div className="flex flex-wrap gap-2">{feedback.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
        </Panel>
      ) : null}
      <Panel>
        <SectionTitle>Your writing ({submission.wordCount} words)</SectionTitle>
        {submission.promptText ? <p className="muted-copy mb-3 whitespace-pre-wrap text-sm leading-6">{submission.promptText}</p> : null}
        <p className="whitespace-pre-wrap rounded-md bg-surface-container-lowest/80 p-4 text-base leading-7">{submission.body}</p>
      </Panel>
    </div>
  );
}
