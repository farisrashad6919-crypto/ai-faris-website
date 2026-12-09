import Image from "next/image";

import { SectionShell } from "@/components/sections/section-shell";
import { copy, text } from "@/content/locale-copy";
import type { LocalizedText } from "@/content/types";
import type { Locale } from "@/i18n/routing";

const marks: { title: LocalizedText; body: LocalizedText }[] = [
  {
    title: text("The prompt is unpacked first", { ar: "نفكّك السؤال أولاً" }),
    body: text(
      "Each part of the question is highlighted before speaking, so no part of the prompt is left unanswered.",
      {
        ar: "نحدّد كل جزء من السؤال ونظلله قبل التحدث، حتى لا يُترك أي جزء من المطلوب دون إجابة.",
      },
    ),
  },
  {
    title: text("The answer gets a shape", { ar: "الإجابة تأخذ هيكلاً واضحاً" }),
    body: text(
      "Place, time, view, reason: the same four moves each time, so the answer holds up under pressure.",
      {
        ar: "المكان، الزمن، المنظر، السبب: نفس الخطوات الأربع في كل مرة، لتصمد الإجابة تحت الضغط.",
      },
    ),
  },
  {
    title: text("Correction happens in the moment", { ar: "التصحيح يحدث أثناء الحصة" }),
    body: text(
      "Tense, linking and sentence control are fixed while you speak, not saved for a report afterwards.",
      {
        ar: "نصلح الأزمنة والربط وضبط الجملة أثناء تحدثك، لا في تقرير لاحق.",
      },
    ),
  },
];

export function MarkingProof({ locale }: { locale: Locale }) {
  const t = (value: LocalizedText) => copy(locale, value);

  return (
    <SectionShell
      description={t(
        text("A real Part 2 cue card from a lesson, with the prompts marked before the answer is built.", {
          ar: "بطاقة سؤال حقيقية من الجزء الثاني في حصة فعلية، مع تحديد المطلوب قبل بناء الإجابة.",
        }),
      )}
      title={t(text("How I mark it", { ar: "كيف أصحّح إجابتك" }))}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:items-center">
        <figure className="paper-panel w-full max-w-[660px] overflow-hidden rounded-lg p-2">
          <Image
            alt="A Part 2 speaking cue card on a shared lesson screen, with the four prompts highlighted in green"
            className="h-auto w-full rounded-md"
            height={287}
            sizes="(max-width: 1024px) 100vw, 55vw"
            src="/images/landing/classes/class-ielts-test-prep-02-marked.webp"
            width={660}
          />
        </figure>
        <ol className="space-y-5">
          {marks.map((mark, index) => (
            <li className="flex gap-4" key={mark.title.en}>
              <span className="mt-0.5 shrink-0 text-sm font-semibold text-tertiary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-primary">{t(mark.title)}</h3>
                <p className="muted-copy mt-1 text-sm leading-6">{t(mark.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </SectionShell>
  );
}
