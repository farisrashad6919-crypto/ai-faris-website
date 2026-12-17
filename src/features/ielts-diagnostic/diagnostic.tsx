"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { markDiagnostic } from "./actions";
import type { RawSectionResult, SkillSelection } from "./scoring";
import type { PublicSection, Track } from "./types";

type Props = { academic: PublicSection[]; general: PublicSection[]; listening: PublicSection[] };
const skillName = { reading: "Reading", listening: "Listening" };
const trackName = { academic: "Academic", general: "General Training" };

export function Diagnostic({ academic, general, listening }: Props) {
  const [track, setTrack] = useState<Track>("academic");
  const [skill, setSkill] = useState<SkillSelection>("reading");
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<RawSectionResult[] | null>(null);
  const [message, setMessage] = useState("");
  const [showEnd, setShowEnd] = useState(false);
  const [checking, startChecking] = useTransition();
  const sectionTitle = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const reading = track === "academic" ? academic : general;
  const sections = [...(skill === "reading" ? [] : listening), ...(skill === "listening" ? [] : reading)];
  const active = sections[step];
  const total = sections.reduce((sum, section) => sum + section.items.length, 0);
  const completed = sections.flatMap((section) => section.items).filter((item) => answers[item.id]?.trim()).length;
  const view = results ? "result" : showEnd ? "confirmation" : step;

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    sectionTitle.current?.focus();
  }, [view]);

  function reset() {
    setStep(-1); setAnswers({}); setResults(null); setMessage(""); setShowEnd(false);
  }

  function mark() {
    setMessage("");
    startChecking(async () => {
      try {
        const response = await markDiagnostic({ track, skill, answers });
        if ("error" in response) { setMessage(response.error); return; }
        setResults(response.results);
        setShowEnd(false);
      } catch {
        setMessage("Could not check your answers. Your work is still here. Try again.");
      }
    });
  }

  if (results) return <section className="grid gap-5" aria-labelledby="practice-result">
    <h2 id="practice-result" ref={sectionTitle} tabIndex={-1} className="text-3xl font-semibold">Your practice results</h2>
    <p>These marks are for this practice only. They do not tell you your IELTS band. Speaking and Writing were not tested.</p>
    {results.map((result) => <Result key={result.skill} result={result} />)}
    <div className="flex flex-wrap gap-3">
      <Link className="button-primary" href="/en/contact">Work with Faris</Link>
      <button type="button" className="button-secondary" onClick={reset}>Start again</button>
    </div>
  </section>;

  if (showEnd) return <section className="paper-panel grid gap-4 rounded-lg p-5" aria-labelledby="check-title">
    <h2 id="check-title" ref={sectionTitle} tabIndex={-1} className="text-2xl font-semibold">Check your answers</h2>
    <p>You answered {completed} of {total} questions. Blank answers do not earn marks. They will be shown as skipped.</p>
    {message && <p role="alert">{message}</p>}
    <div className="flex flex-wrap gap-3">
      <button type="button" className="button-primary" disabled={checking || completed === 0} onClick={mark}>{checking ? "Checking…" : "See my marks"}</button>
      <button type="button" className="button-secondary" disabled={checking} onClick={() => { setShowEnd(false); setMessage(""); }}>Go back</button>
    </div>
  </section>;

  if (!active) return <section className="paper-panel grid gap-5 rounded-lg p-5" aria-labelledby="choose-test">
    <h2 id="choose-test" ref={sectionTitle} tabIndex={-1} className="text-2xl font-semibold">Choose your test</h2>
    <fieldset className="grid gap-2"><legend className="mb-2 font-semibold">Test type</legend>
      {(Object.keys(trackName) as Track[]).map((entry) => <label className="flex min-h-11 items-center gap-3" key={entry}>
        <input className="size-5 accent-[#243f75]" type="radio" name="track" value={entry} checked={track === entry} onChange={() => setTrack(entry)} />{trackName[entry]}
      </label>)}
    </fieldset>
    {listening.length > 0 && <label className="grid max-w-sm gap-2 font-semibold">Skill to practise
      <select className="premium-input font-normal" value={skill} onChange={(event) => setSkill(event.target.value as SkillSelection)}>
        <option value="reading">Reading</option><option value="listening">Listening</option><option value="both">Reading and Listening</option>
      </select>
    </label>}
    <p>{total} questions. No account needed. If you reload the page, you will start again.</p>
    <button type="button" className="button-primary justify-self-start" onClick={() => setStep(0)}>Start practice</button>
  </section>;

  return <section className="grid gap-4" aria-labelledby="section-title">
    <p className="eyebrow">{skillName[active.skill]} · Part {step + 1} of {sections.length} · {completed}/{total} answered</p>
    <h2 id="section-title" ref={sectionTitle} tabIndex={-1} className="text-2xl font-semibold">{active.title}</h2>
    {active.skill === "reading" && <a className="button-tertiary justify-self-start lg:hidden" href="#practice-questions">Go to the questions</a>}
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <div id="practice-source" className="paper-panel grid gap-3 rounded-lg p-5" aria-label={active.skill === "reading" ? "Reading text" : "Listening clip"}>
        {active.paragraphs?.map((paragraph) => <p className="leading-7" key={paragraph}>{paragraph}</p>)}
        {active.audio && <><p>Read the questions. Then play the clip. Try listening once before you replay it.</p>
          <audio className="w-full" aria-label={active.title} controls preload="metadata" src={active.audio} key={active.id}>Your browser cannot play this clip.</audio></>}
      </div>
      <div id="practice-questions" className="grid gap-3">
        {active.skill === "reading" && <a className="button-tertiary justify-self-start lg:hidden" href="#practice-source">Back to the text</a>}
        {active.items.map((item, index) => {
          const number = sections.slice(0, step).reduce((sum, section) => sum + section.items.length, 0) + index + 1;
          const change = (answer: string) => setAnswers((current) => ({ ...current, [item.id]: answer }));
          return item.choices ? <fieldset className="paper-panel rounded-lg px-4 pb-3 pt-1" key={item.id}>
            <legend className="px-1 font-semibold">{number}. {item.prompt}</legend>
            {item.choices.map((choice) => <label key={choice} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-slate-100">
              <input className="size-5 shrink-0 accent-[#243f75]" type="radio" name={item.id} value={choice} checked={answers[item.id] === choice} onChange={() => change(choice)} />{choice}
            </label>)}
            {answers[item.id] && <button type="button" className="button-tertiary min-h-11" aria-label={`Clear answer to question ${number}`} onClick={() => change("")}>Clear answer</button>}
          </fieldset> : <label className="paper-panel grid gap-2 rounded-lg p-4 font-semibold" key={item.id}>
            <span>{number}. {item.prompt}</span>
            <input className="premium-input font-normal" maxLength={160} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={answers[item.id] ?? ""} onChange={(event) => change(event.target.value)} />
          </label>;
        })}
      </div>
    </div>
    <div className="flex flex-wrap gap-3">
      {step > 0 && <button type="button" className="button-secondary" onClick={() => setStep(step - 1)}>Previous part</button>}
      {step < sections.length - 1
        ? <button type="button" className="button-primary" onClick={() => setStep(step + 1)}>Next part</button>
        : <button type="button" className="button-primary" onClick={() => setShowEnd(true)}>Finish practice</button>}
    </div>
  </section>;
}

function Result({ result }: { result: RawSectionResult }) {
  return <article className="paper-panel grid gap-4 rounded-lg p-5" aria-label={`${skillName[result.skill]} result`}>
    <div>
      <h3 className="text-xl font-semibold">{skillName[result.skill]}</h3>
      <p className="text-3xl font-semibold">{result.correct} / {result.total}</p>
      {result.unanswered > 0 && <p>{result.unanswered} skipped. Skipped answers are not used to pick weak spots.</p>}
    </div>
    <div><h4 className="mb-2 font-semibold">What to practise next</h4>
      {result.weakSpots.length ? <ul className="grid gap-3">{result.weakSpots.map((spot) => <li key={spot.label}>
        <p className="font-semibold">{spot.label} · {spot.missed} missed of {spot.tried} tried</p><p>{spot.practice}</p>
      </li>)}</ul> : <p>{result.unanswered ? "No weak spot showed in the answers you tried. Try the questions you skipped." : "You got every answer right on this set. Try a new, longer practice test next."}</p>}
    </div>
    <details><summary className="min-h-11 cursor-pointer font-semibold">Review answers</summary>
      <ol className="grid gap-3">{result.details.map((row, index) => <li className="border-t border-slate-200 pt-3" key={row.id}>
        <p className="font-semibold">{index + 1}. {row.prompt}</p>
        <p>{row.status === "correct" ? "Correct" : row.status === "skipped" ? "Skipped" : `Your answer: ${row.answer}`}. Answer: {row.correct}.</p>
        <p>{row.evidence}</p>
      </li>)}</ol>
    </details>
  </article>;
}
