"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { submitWriting } from "../student-actions";
import type { WritingTask } from "../types";
import { MAX_BODY_CHARS, TASK_LIMITS, countWords, type StarterPrompt } from "../writing/prompts";

export function WritingBox({ prompts, task, requestId }: { prompts: StarterPrompt[]; task: WritingTask; requestId: string }) {
  const [state, submit, pending] = useActionState(submitWriting, { message: "" });
  const [prompt, setPrompt] = useState(prompts[0]);
  const [body, setBody] = useState("");
  const [start, setStart] = useState<number>();
  const [used, setUsed] = useState(0);
  const [sentSeconds, setSentSeconds] = useState<number>();
  const limit = TASK_LIMITS[task];
  useEffect(() => {
    if (!start || sentSeconds !== undefined) return;
    const timer = window.setInterval(() => setUsed(Math.min(21600, Math.floor((Date.now() - start) / 1000))), 500);
    return () => window.clearInterval(timer);
  }, [start, sentSeconds]);
  useEffect(() => {
    if (!body || state.ok) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [body, state.ok]);
  if (state.ok) return <div className="paper-panel rounded-lg p-4"><p role="status">{state.message}</p><Link className="button-secondary mt-3" href="/ielts/portal">See my answers</Link></div>;
  const time = Math.abs(limit.timerMinutes * 60 - used);
  const timeText = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
  return <form action={submit} onSubmit={() => setSentSeconds(used)} className="grid gap-4">
    <input type="hidden" name="id" value={requestId} /><input type="hidden" name="task" value={task} />
    <input type="hidden" name="prompt" value={prompt.id} /><input type="hidden" name="seconds" value={sentSeconds ?? used} />
    <label className="grid gap-1">Question<select className="premium-input" value={prompt.id} disabled={sentSeconds !== undefined} onChange={(e) => setPrompt(prompts.find((p) => p.id === e.target.value) ?? prompts[0])}>
      {prompts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
    </select></label>
    <p className="paper-panel whitespace-pre-wrap rounded-lg p-4">{prompt.text}</p>
    <div className="glass-panel sticky top-1 flex flex-wrap justify-between gap-2 rounded-lg px-4 py-3">
      <span>{countWords(body)} words · Aim for {limit.minWords}</span><span>{used > limit.timerMinutes * 60 ? "Over by" : "Time left"}: {timeText}</span>
    </div>
    <label className="grid gap-1">Your answer<textarea className="premium-input min-h-64 text-base" name="body" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={MAX_BODY_CHARS} required
      value={body} readOnly={sentSeconds !== undefined} onChange={(e) => { if (!start) setStart(Date.now()); setBody(e.target.value); }} /></label>
    <p role="note">Your answer is not saved until you see “Sent to Faris”. Copy it before you close this page.</p>
    <button className="button-primary justify-self-start" disabled={pending || countWords(body) === 0}>{pending ? "Sending…" : state.message ? "Try sending again" : "Send to Faris"}</button>
    {state.message && <p role="alert">{state.message}</p>}
  </form>;
}
