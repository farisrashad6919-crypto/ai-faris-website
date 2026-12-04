import type { IeltsTrack, WritingPrompt, WritingTask } from "../types";

export type StarterPrompt = Omit<WritingPrompt, "createdAt">;

/*
 * Starter prompts, written for this site in the style of IELTS tasks. They are not copied from any published test.
 * Faris adds his own prompts and chart images in the admin area.
 */
export const starterPrompts: StarterPrompt[] = [
  {
    id: "starter-t2-1",
    task: "task2",
    track: null,
    title: "Working from home",
    text: "More people now work from home for at least part of the week. Do the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    imageUrl: null,
  },
  {
    id: "starter-t2-2",
    task: "task2",
    track: null,
    title: "Learning a second language early",
    text: "Some people believe children should begin learning a foreign language at the age of five. Others think it is better to wait until secondary school.\n\nDiscuss both views and give your own opinion.",
    imageUrl: null,
  },
  {
    id: "starter-t2-3",
    task: "task2",
    track: null,
    title: "Public money and the arts",
    text: "Some people think governments should spend public money on museums and theatres. Others believe the money should go to health and education.\n\nTo what extent do you agree or disagree?",
    imageUrl: null,
  },
  {
    id: "starter-t2-4",
    task: "task2",
    track: null,
    title: "City life and traffic",
    text: "Traffic congestion is a growing problem in many large cities.\n\nWhat are the causes of this problem, and what measures could reduce it?",
    imageUrl: null,
  },
  {
    id: "starter-t1g-1",
    task: "task1",
    track: "general",
    title: "Letter: noisy neighbour",
    text: "You live in a block of flats. Your neighbour often plays loud music late at night.\n\nWrite a letter to your neighbour. In your letter:\n- describe the problem\n- explain how it affects you\n- say what you would like them to do\n\nBegin your letter as follows: Dear ...",
    imageUrl: null,
  },
  {
    id: "starter-t1g-2",
    task: "task1",
    track: "general",
    title: "Letter: course refund",
    text: "You paid for an evening course, but it was cancelled after two weeks.\n\nWrite a letter to the course manager. In your letter:\n- explain what happened\n- say how it affected you\n- ask for what you want the manager to do\n\nBegin your letter as follows: Dear Sir or Madam,",
    imageUrl: null,
  },
  {
    id: "starter-t1g-3",
    task: "task1",
    track: "general",
    title: "Letter: recommending a place",
    text: "A friend from another country is visiting your city next month and has asked for advice.\n\nWrite a letter to your friend. In your letter:\n- suggest where to stay\n- recommend two places to visit\n- say what to bring\n\nBegin your letter as follows: Dear ...",
    imageUrl: null,
  },
  {
    id: "starter-t1a-1",
    task: "task1",
    track: "academic",
    title: "Table: weekly time spent online (made-up data)",
    text: "The table below shows the average number of hours per week that people in four age groups spent on three online activities in a fictional survey.\n\nActivity | 18-24 | 25-39 | 40-59 | 60+\nStreaming video | 9 | 7 | 5 | 3\nSocial media | 11 | 6 | 3 | 1\nOnline banking | 1 | 2 | 2 | 2\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    imageUrl: null,
  },
  {
    id: "starter-t1a-2",
    task: "task1",
    track: "academic",
    title: "Line graph: bus passengers (made-up data)",
    text: "The data below shows the number of bus passengers, in millions per year, in a fictional city.\n\nYear | 2015 | 2017 | 2019 | 2021 | 2023\nPassengers | 42 | 45 | 51 | 30 | 44\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    imageUrl: null,
  },
];

export function promptsFor(task: WritingTask, track: IeltsTrack, extra: StarterPrompt[] = []): StarterPrompt[] {
  return [...extra, ...starterPrompts].filter((p) => p.task === task && (p.track === null || p.track === track));
}

export const TASK_LIMITS: Record<WritingTask, { minWords: number; timerMinutes: number; label: string }> = {
  task1: { minWords: 150, timerMinutes: 20, label: "Task 1" },
  task2: { minWords: 250, timerMinutes: 40, label: "Task 2" },
};

export const TIMER_OPTIONS = [20, 40, 60] as const;
export const MAX_BODY_CHARS = 12000;

/** Counts words the way IELTS markers do: runs of non-space characters. Hyphenated words count once. */
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
