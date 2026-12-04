import { cefrLevels, type CefrLevel, type DrillAnswer, type IeltsTrack } from "../types";
import { practiceBank, type PracticeItem, type PracticeSkill } from "./bank";

export const DEFAULT_PRACTICE_LEVEL: CefrLevel = "B1";
export const SET_SIZE = 8;

/** The levels a student practises: one below to one above the placement estimate. */
export function practiceLevels(placement: string | null): CefrLevel[] {
  const base = cefrLevels.includes(placement as CefrLevel)
    ? (placement as CefrLevel)
    : placement === "Pre-A1"
      ? "A1"
      : DEFAULT_PRACTICE_LEVEL;
  const i = cefrLevels.indexOf(base);
  return cefrLevels.filter((_, idx) => idx >= i - 1 && idx <= i + 1);
}

export type PublicPracticeItem = Pick<PracticeItem, "id" | "level" | "skill" | "stem" | "options">;

export function toPublicItem(item: PracticeItem): PublicPracticeItem {
  return { id: item.id, level: item.level, skill: item.skill, stem: item.stem, options: item.options };
}

/**
 * Picks a set for a student: items in their level window and track, never-answered first, then ones they got wrong,
 * then ones they already got right. A stable order keeps the page predictable between visits.
 */
export function buildSet(args: {
  placement: string | null;
  track: IeltsTrack;
  skill: PracticeSkill | "mixed";
  history: DrillAnswer[];
  size?: number;
}): PracticeItem[] {
  const levels = practiceLevels(args.placement);
  const size = args.size ?? SET_SIZE;
  const pool = practiceBank.filter(
    (item) =>
      levels.includes(item.level) &&
      (item.track === "both" || item.track === args.track) &&
      (args.skill === "mixed" ? item.skill !== "task1" : item.skill === args.skill),
  );

  const lastResult = new Map<string, boolean>();
  for (const answer of args.history) lastResult.set(answer.itemId, answer.correct);
  const rank = (item: PracticeItem) => (!lastResult.has(item.id) ? 0 : lastResult.get(item.id) === false ? 1 : 2);

  const sorted = [...pool].sort((a, b) => rank(a) - rank(b));
  const chosen = sorted.slice(0, size);
  if (args.skill !== "mixed") return chosen;

  // Mixed sets alternate grammar and lexis for variety.
  const grammar = chosen.filter((i) => i.skill === "grammar");
  const lexis = chosen.filter((i) => i.skill === "lexis");
  const out: PracticeItem[] = [];
  while (grammar.length || lexis.length) {
    const g = grammar.shift();
    const l = lexis.shift();
    if (g) out.push(g);
    if (l) out.push(l);
  }
  return out;
}

export function progressSummary(history: DrillAnswer[]) {
  const latest = new Map<string, boolean>();
  for (const answer of history) latest.set(answer.itemId, answer.correct);
  const known = [...latest.values()].filter(Boolean).length;
  return { answered: history.length, itemsMastered: known, itemsAttempted: latest.size };
}
