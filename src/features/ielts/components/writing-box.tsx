"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";

import { useRouter } from "next/navigation";

import { saveDraftAction, submitWritingAction } from "../student-actions";
import { MAX_BODY_CHARS, TIMER_OPTIONS, countWords } from "../writing/prompts";
import type { WritingTask } from "../types";

export type PromptOption = { id: string; title: string; text: string; imageUrl: string | null };

type Draft = { promptId: string | null; promptTitle: string; promptText: string; body: string; secondsUsed: number; timerMinutes: number | null };

type Props = {
  token: string;
  task: WritingTask;
  minWords: number;
  defaultTimer: number;
  prompts: PromptOption[];
  draft: Draft | null;
};

/** Paste is off by default, like the real exam. This is the one switch to change that. */
const ALLOW_PASTE = false;
const FREE_ID = "free";

const clock = (total: number) => {
  const s = Math.abs(total);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export function WritingBox({ token, task, minWords, defaultTimer, prompts, draft }: Props) {
  const router = useRouter();
  const storageKey = `ielts-draft:${token.slice(0, 10)}:${task}`;
  const [promptId, setPromptId] = useState(draft?.promptId ?? prompts[0]?.id ?? FREE_ID);
  const [body, setBody] = useState(() => {
    if (draft?.body) return draft.body;
    if (typeof window !== "undefined") return window.localStorage.getItem(storageKey) ?? "";
    return "";
  });
  const [freePrompt, setFreePrompt] = useState(draft?.promptId === null ? draft.promptText : "");
  const [minutes, setMinutes] = useState(draft?.timerMinutes ?? defaultTimer);
  const [seconds, setSeconds] = useState(draft?.secondsUsed ?? 0);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(draft ? "saved" : "idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = useRef(false);
  const latest = useRef({ body, seconds });

  const prompt = prompts.find((p) => p.id === promptId) ?? null;
  const words = useMemo(() => countWords(body), [body]);
  const limit = minutes * 60;
  const overTime = seconds > limit;
  const remaining = limit - seconds;

  const payload = useCallback(
    () => ({
      task,
      promptId: prompt ? prompt.id : null,
      promptTitle: prompt ? prompt.title : "Free writing",
      promptText: prompt ? prompt.text : freePrompt,
      body: latest.current.body,
      secondsUsed: Math.min(latest.current.seconds, 21600),
      timerMinutes: minutes,
      overTime: latest.current.seconds > minutes * 60,
    }),
    [task, prompt, freePrompt, minutes],
  );

  const save = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    setStatus("saving");
    try {
      const res = await saveDraftAction(token, payload());
      if (res.ok) {
        setStatus("saved");
        setSavedAt(new Date());
      } else {
        dirty.current = true;
        setStatus("error");
        setMessage(res.message ?? "Could not save.");
      }
    } catch {
      dirty.current = true;
      setStatus("error");
    }
  }, [token, payload]);

  useEffect(() => {
    latest.current = { body, seconds };
  }, [body, seconds]);

  // Timer
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Autosave 2 seconds after the last change, plus a backup copy in this browser.
  useEffect(() => {
    if (!dirty.current) return;
    window.localStorage.setItem(storageKey, body);
    const id = window.setTimeout(save, 2000);
    return () => window.clearTimeout(id);
  }, [body, promptId, freePrompt, minutes, save, storageKey]);

  // Keep the timer position in the draft too, every 30 seconds while it runs.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      dirty.current = true;
      void save();
    }, 30000);
    return () => window.clearInterval(id);
  }, [running, save]);

  function onChange(value: string) {
    if (value.length > MAX_BODY_CHARS) return;
    dirty.current = true;
    setBody(value);
    if (!running && seconds === 0) setRunning(true);
  }

  function submit() {
    if (words < 20) {
      setMessage("Write a little more before you submit.");
      return;
    }
    const short = words < minWords ? ` You are under ${minWords} words.` : "";
    if (!window.confirm(`Submit for marking?${short} You cannot change it after you submit.`)) return;
    setRunning(false);
    latest.current = { body, seconds };
    startTransition(async () => {
      const res = await submitWritingAction(token, payload());
      if (res.ok) {
        window.localStorage.removeItem(storageKey);
        router.push(`/ielts/s/${token}/feedback`);
      } else {
        setMessage(res.message ?? "Could not submit.");
      }
    });
  }

  const reached = words >= minWords;

  return (
    <div className="flex flex-col gap-4">
      <div className="paper-panel rounded-lg p-4 md:p-6">
        {prompts.length > 0 ? (
          <div className="mb-3">
            <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor="prompt">Question</label>
            <select
              className="premium-input"
              id="prompt"
              onChange={(e) => { dirty.current = true; setPromptId(e.target.value); }}
              value={promptId}
            >
              {prompts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              <option value={FREE_ID}>My own question (type it below)</option>
            </select>
          </div>
        ) : null}
        {prompt ? (
          <>
            <p className="whitespace-pre-wrap text-base leading-7">{prompt.text}</p>
            {prompt.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={`Chart for: ${prompt.title}`} className="mt-3 max-h-96 w-full rounded-md border border-outline-variant/50 object-contain" src={prompt.imageUrl} />
            ) : null}
          </>
        ) : (
          <textarea
            aria-label="Type the question here"
            className="premium-input min-h-24"
            onChange={(e) => { dirty.current = true; setFreePrompt(e.target.value.slice(0, 5000)); }}
            placeholder="Type or paste the question here"
            value={freePrompt}
          />
        )}
      </div>

      <div className="glass-panel sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3">
        <div className="flex items-center gap-3">
          <span aria-label="Time left" className={`font-mono text-2xl font-bold tabular-nums ${overTime ? "text-error" : "text-primary"}`} data-testid="timer">
            {overTime ? "+" : ""}{clock(remaining)}
          </span>
          <button className="button-secondary !px-3 !py-1.5" onClick={() => setRunning((r) => !r)} type="button">
            {running ? "Pause" : seconds > 0 ? "Resume" : "Start"}
          </button>
          <select
            aria-label="Timer length"
            className="premium-input !w-auto !py-1.5"
            disabled={running}
            onChange={(e) => { dirty.current = true; setMinutes(Number(e.target.value)); }}
            value={minutes}
          >
            {TIMER_OPTIONS.map((m) => <option key={m} value={m}>{m} min</option>)}
          </select>
        </div>
        <p className={`text-sm font-bold ${reached ? "text-primary" : "text-tertiary"}`} data-testid="word-count">
          {words} words
          <span className="font-medium text-secondary"> / {minWords} {reached ? "reached" : "minimum"}</span>
        </p>
      </div>
      {overTime ? <p className="text-sm font-semibold text-error">Over time. You can keep writing, and your teacher will see it was over time.</p> : null}

      <textarea
        aria-label="Your answer"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        className="premium-input min-h-[60vh] text-base leading-7 md:min-h-[28rem]"
        data-gramm="false"
        data-gramm_editor="false"
        data-enable-grammarly="false"
        onChange={(e) => onChange(e.target.value)}
        onDrop={ALLOW_PASTE ? undefined : (e) => e.preventDefault()}
        onPaste={
          ALLOW_PASTE
            ? undefined
            : (e) => {
                e.preventDefault();
                setMessage("Pasting is switched off, like in the real exam. Type your answer.");
              }
        }
        placeholder="Start typing here. The timer starts with your first keystroke."
        spellCheck={false}
        value={body}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="muted-copy text-sm" aria-live="polite">
          {status === "saving" ? "Saving..." : status === "saved" ? `Draft saved${savedAt ? ` at ${savedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : ""}` : status === "error" ? "Could not save. Your text is kept in this browser." : "Not saved yet"}
        </p>
        <button className="button-primary" disabled={pending} onClick={submit} type="button">
          {pending ? "Submitting..." : "Submit for marking"}
        </button>
      </div>
      {message ? <p className="text-sm font-semibold text-error" role="alert">{message}</p> : null}
    </div>
  );
}
