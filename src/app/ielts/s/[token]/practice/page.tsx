import Link from "next/link";

import { PageTitle, Panel, first, trackLabel } from "@/features/ielts/components/ui";
import { PracticeRunner } from "@/features/ielts/components/practice-runner";
import { buildSet, practiceLevels, toPublicItem } from "@/features/ielts/practice/select";
import { getStudentOr404 } from "@/features/ielts/student-session";
import { getStore } from "@/features/ielts/store";

export const metadata = { title: "Practice" };

const SKILLS = [
  { key: "mixed", label: "Grammar and vocabulary" },
  { key: "grammar", label: "Grammar" },
  { key: "lexis", label: "Vocabulary" },
  { key: "task1", label: "Task 1 drills" },
] as const;

export default async function PracticePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const sp = await searchParams;
  const student = await getStudentOr404(token);
  const skill = SKILLS.find((s) => s.key === first(sp.skill))?.key ?? "mixed";
  const history = await getStore().listDrill(student.id);
  const set = buildSet({ placement: student.placementLevel, track: student.track, skill, history });
  const levels = practiceLevels(student.placementLevel);
  const base = `/ielts/s/${token}/practice`;

  return (
    <>
      <PageTitle eyebrow={`Levels ${levels[0]} to ${levels[levels.length - 1]}`} title="Practice">
        {student.placementLevel
          ? `Matched to your level quiz result (${student.placementLevel}).`
          : "Take the level quiz first so this fits you. Until then you get intermediate items."}
        {skill === "task1" ? ` Drills for ${trackLabel(student.track)} Task 1.` : ""}
      </PageTitle>
      <nav aria-label="Practice type" className="-mx-1 mb-5 flex gap-2 overflow-x-auto pb-1">
        {SKILLS.map((s) => (
          <Link
            aria-current={s.key === skill ? "page" : undefined}
            className={`shrink-0 rounded-sm border px-4 py-2 text-sm font-semibold ${s.key === skill ? "border-accent-blue bg-accent-pale-blue text-primary" : "border-outline-variant/60 text-secondary"}`}
            href={`${base}?skill=${s.key}`}
            key={s.key}
          >
            {s.label}
          </Link>
        ))}
      </nav>
      <Panel>
        <PracticeRunner items={set.map(toPublicItem)} key={`${skill}-${set.map((i) => i.id).join(",")}`} token={token} />
      </Panel>
    </>
  );
}
