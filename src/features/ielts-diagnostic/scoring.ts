import type { PublicSection, QuestionType, Section, Skill } from "./types";
import { nextPractice, typeLabels } from "./types";

export function publicSections(sections: Section[]): PublicSection[] {
  return sections.map(({ id, skill, title, paragraphs, audio, items }) => ({
    id, skill, title, paragraphs, audio,
    items: items.map(({ id, type, prompt, choices }) => ({ id, type, prompt, choices })),
  }));
}

function normalize(answer: string) {
  return answer.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

export function scorePractice(sections: Section[], answers: Record<string, string>) {
  const skills = [...new Set(sections.map((s) => s.skill))];
  return skills.map((skill) => {
    const items = sections.filter((s) => s.skill === skill).flatMap((s) => s.items);
    const details = items.map((item) => {
      const answer = answers[item.id]?.trim();
      const status = !answer ? "skipped" : item.accepted.some((correct) => normalize(correct) === normalize(answer)) ? "correct" : "missed";
      return { id: item.id, type: item.type, prompt: item.prompt, answer: answer || null, status, correct: item.accepted[0], evidence: item.evidence } as const;
    });
    const groups = new Map<QuestionType, { seen: number; tried: number; missed: number }>();
    for (const row of details) {
      const totals = groups.get(row.type) ?? { seen: 0, tried: 0, missed: 0 };
      totals.seen++;
      if (row.status !== "skipped") totals.tried++;
      if (row.status === "missed") totals.missed++;
      groups.set(row.type, totals);
    }
    const weakSpots = [...groups.entries()].filter(([, group]) => group.missed > 0)
      .sort(([a, x], [b, y]) => y.missed - x.missed || a.localeCompare(b))
      .map(([type, group]) => ({ label: typeLabels[type], tried: group.tried, missed: group.missed, practice: nextPractice[type] }));
    return {
      skill, correct: details.filter((row) => row.status === "correct").length, total: items.length,
      unanswered: details.filter((row) => row.status === "skipped").length, weakSpots, details,
    };
  });
}
export type RawSectionResult = ReturnType<typeof scorePractice>[number];
export type SkillSelection = Skill | "both";
