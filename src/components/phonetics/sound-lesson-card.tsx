"use client";

import { tr } from "@/content/phonetics-ar";
import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, CheckCircle2 } from "lucide-react";

import { AudioButton } from "@/components/phonetics/audio-button";
import { CopyPracticeButton } from "@/components/phonetics/course-tools";
import {
  getExpandedMinimalPairs,
  getExpandedWords,
  getPairSpeechText,
  getPracticeParagraph,
  getPracticeSentences,
  getRepeatDrill,
  getSelfCheck,
  getSentenceSpeechText,
  getSoundQuiz,
  getSoundSpeechText,
  getWordSpeechText,
} from "@/components/phonetics/lesson-utils";
import { PracticeChecklist } from "@/components/phonetics/practice-checklist";
import { QuizReveal } from "@/components/phonetics/quiz-reveal";
import {
  practiceChecklistItems,
  type MinimalPair,
  type SoundLesson,
  type SoundWord,
} from "@/content/phonetics-course";
import { cn } from "@/lib/utils";

export function WordList({ words }: { words: SoundWord[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {words.map((word) => (
        <div
          className="flex items-center justify-between gap-3 rounded-sm border border-outline-variant/38 bg-white/75 p-3"
          key={`${word.text}-${word.ipa}`}
        >
          <div>
            <p className="font-semibold text-primary">{word.text}</p>
            {word.ipa ? (
              <p className="text-sm text-secondary">{word.ipa}</p>
            ) : null}
          </div>
          <AudioButton
            compact
            label={word.text}
            speechText={getWordSpeechText(word)}
            text={word.text}
          />
        </div>
      ))}
    </div>
  );
}

export function MinimalPairs({ pairs }: { pairs: MinimalPair[] }) {
  return (
    <div className="grid gap-2">
      {pairs.map((pair) => (
        <div
          className="grid gap-3 rounded-sm border border-outline-variant/38 bg-white/75 p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
          key={`${pair.left}-${pair.right}`}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <p className="font-semibold text-primary">{pair.left}</p>
              <p className="text-sm text-secondary">{pair.leftIpa}</p>
            </div>
            <div>
              <p className="font-semibold text-primary">{pair.right}</p>
              <p className="text-sm text-secondary">{pair.rightIpa}</p>
            </div>
          </div>
          <AudioButton
            compact
            label={`${pair.left} and ${pair.right}`}
            speechText={getPairSpeechText(pair)}
            text={`${pair.left}. ${pair.right}. ${pair.left}. ${pair.right}.`}
          />
        </div>
      ))}
    </div>
  );
}

export function LessonDetail({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="rounded-md border border-outline-variant/40 bg-surface-container-lowest/76 p-4" open={open}>
      <summary className="flex items-center justify-between gap-4 text-start font-display text-xl text-primary">
        <span>{title}</span>
        <ArrowDown aria-hidden="true" className="size-4 shrink-0 text-secondary" />
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

const slug = (value: string) => value.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, "");

export function SoundLessonCard({ sound }: { sound: SoundLesson }) {
  const t = useTranslations("Phonetics");
  const hints = useTranslations("PhoneticsHints");
  const locale = useLocale();
  const types = useTranslations("PhoneticsTypes");
  const lessonWords = getExpandedWords(sound);
  const lessonPairs = getExpandedMinimalPairs(sound);
  const lessonSentences = getPracticeSentences(sound);
  const repeatDrill = getRepeatDrill(sound);
  const practiceParagraph = getPracticeParagraph(sound);
  const selfCheck = getSelfCheck(sound);
  const quiz = getSoundQuiz(sound);
  const practiceText = [
    sound.title,
    ...lessonWords.map((word) => `${word.text}${word.ipa ? ` ${word.ipa}` : ""}`),
    ...lessonPairs.map((pair) => `${pair.left} ${pair.leftIpa} - ${pair.right} ${pair.rightIpa}`),
    ...lessonSentences,
    practiceParagraph,
  ].join("\n");

  return (
    <article
      className="paper-panel rounded-md p-5 scroll-mt-28"
      id={`sound-${sound.id}`}
    >
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "rounded-sm px-3 py-1 text-sm font-bold",
                sound.group === "consonants"
                  ? "bg-accent-pale-blue text-accent-navy"
                  : "bg-accent-pale-red text-tertiary",
              )}
            >
              {sound.ipa}
            </span>
            <span className="rounded-sm border border-outline-variant/52 bg-white/70 px-3 py-1 text-sm font-semibold text-secondary">
              {types(slug(sound.soundType) as never)}
            </span>
          </div>
          <h3 className="mt-4 text-3xl">{sound.title}</h3>
          <p className="muted-copy mt-3 max-w-2xl text-base leading-7">
            {hints(sound.id as never)}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <AudioButton
              label={sound.example.text}
              speechText={getSoundSpeechText(sound)}
              text={sound.audioText}
            />
            <CopyPracticeButton className="shadow-none" text={practiceText} />
          </div>
        </div>

        <PracticeChecklist
          className="self-start"
          items={practiceChecklistItems}
          storageId={`sound-${sound.id}`}
        />
      </div>

      <div className="mt-6 grid gap-3">
        <LessonDetail open title={t("learn")}>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
            <p className="muted-copy text-base leading-7">
              {tr(locale, sound.mouthPosition)}
            </p>
            <div className="rounded-md bg-accent-mist p-4">
              <p className="text-xs font-bold uppercase text-secondary">
                {t("commonSpellings")}
              </p>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-primary">
                {sound.spellings.map((spelling) => (
                  <li key={spelling}>{spelling}</li>
                ))}
              </ul>
            </div>
          </div>
        </LessonDetail>

        <LessonDetail title={t("listenRepeat")}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <p className="muted-copy text-base leading-7">
                Listen first. Then repeat slowly. Do not rush. Keep the mouth position from the Learn section.
              </p>
              <div className="mt-4 grid gap-2">
                {repeatDrill.map((line) => (
                  <div className="flex items-center justify-between gap-3 rounded-sm border border-outline-variant/38 bg-white/75 p-3" key={line}>
                    <p className="font-semibold text-primary">{line}</p>
                    <AudioButton
                      compact
                      label={line}
                      speechText={`Listen and repeat. ${line.replace(/-/g, ".")}`}
                      text={line}
                      type="word"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-md bg-accent-mist p-4">
              <h4 className="font-display text-xl text-primary">Record Yourself</h4>
              <ol className="mt-3 grid gap-2 text-sm leading-6 text-secondary">
                <li>1. Open your phone recorder.</li>
                <li>2. Read the word list.</li>
                <li>3. Read the minimal pairs.</li>
                <li>4. Read the practice paragraph.</li>
                <li>5. Listen again and check the target sound.</li>
              </ol>
            </div>
          </div>
        </LessonDetail>

        <LessonDetail title={t("practiceWords")}>
          <WordList words={lessonWords} />
        </LessonDetail>

        <LessonDetail title={t("minimalPairs")}>
          <MinimalPairs pairs={lessonPairs} />
        </LessonDetail>

        <LessonDetail title={t("practiceSentences")}>
          <div className="grid gap-2">
            {lessonSentences.map((sentence) => (
              <div
                className="flex items-center justify-between gap-3 rounded-sm border border-outline-variant/38 bg-white/75 p-3"
                key={sentence}
              >
                <p className="text-base leading-7 text-primary">{sentence}</p>
                <AudioButton
                  compact
                  label={sentence}
                  speechText={getSentenceSpeechText(sentence)}
                  text={sentence}
                />
              </div>
            ))}
          </div>
        </LessonDetail>

        <LessonDetail title={t("practiceParagraph")}>
          <div className="rounded-md bg-white/75 p-4">
            <p className="text-base leading-7 text-primary">{practiceParagraph}</p>
            <div className="mt-4">
              <AudioButton
                label={`${sound.example.text} practice paragraph`}
                speechText={`Listen and repeat the paragraph. ${practiceParagraph}`}
                text={practiceParagraph}
                type="paragraph"
              />
            </div>
          </div>
        </LessonDetail>

        <LessonDetail title={t("commonMistake")}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md bg-accent-pale-red/55 p-4">
              <p className="text-xs font-bold uppercase text-tertiary">
                Common mistake
              </p>
              <p className="mt-2 text-sm leading-6 text-primary">
                {tr(locale, sound.commonMistake)}
              </p>
            </div>
            <div className="rounded-md bg-accent-pale-blue/70 p-4">
              <p className="text-xs font-bold uppercase text-accent-navy">
                Correction tip
              </p>
              <p className="mt-2 text-sm leading-6 text-primary">
                {tr(locale, sound.correctionTip)}
              </p>
            </div>
          </div>
        </LessonDetail>

        <LessonDetail title={t("selfCheckQuiz")}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <h4 className="font-display text-xl text-primary">Self-check</h4>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-secondary">
                {selfCheck.map((item) => (
                  <li className="flex gap-2" key={item}>
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-on-tertiary-container" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-md bg-accent-pale-blue/60 p-4">
                <h5 className="font-display text-lg text-primary">Practice drill</h5>
                <p className="muted-copy mt-2 text-sm leading-6">{sound.practiceDrill}</p>
                <h5 className="mt-4 font-display text-lg text-primary">Homework</h5>
                <p className="muted-copy mt-2 text-sm leading-6">{sound.homework}</p>
              </div>
            </div>
            <QuizReveal items={quiz} />
          </div>
        </LessonDetail>
      </div>
    </article>
  );
}

const INITIAL_VISIBLE = 6;

export function SoundLessonList({
  sounds,
  initialVisible = INITIAL_VISIBLE,
}: {
  sounds: SoundLesson[];
  initialVisible?: number;
}) {
  const t = useTranslations("Phonetics");
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? sounds : sounds.slice(0, initialVisible);
  const hiddenCount = sounds.length - visible.length;

  return (
    <div className="grid gap-5">
      {visible.map((sound) => (
        <SoundLessonCard key={sound.id} sound={sound} />
      ))}
      {sounds.length > initialVisible ? (
        <button
          className="button-secondary mx-auto"
          onClick={() => setShowAll((current) => !current)}
          type="button"
        >
          {showAll
            ? t("showLess")
            : `${t("showMore")} (${hiddenCount})`}
        </button>
      ) : null}
    </div>
  );
}
