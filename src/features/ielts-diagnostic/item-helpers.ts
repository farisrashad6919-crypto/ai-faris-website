import type { Item, QuestionType } from "./types";

export function mc(id: string, type: QuestionType, prompt: string, choices: string[], correct: number, evidence: string): Item {
  return { id, type, prompt, choices, accepted: [choices[correct]], evidence };
}

export function tf(id: string, prompt: string, correct: 0 | 1 | 2, evidence: string): Item {
  return mc(id, "trueFalse", prompt, ["True", "False", "Not Given"], correct, evidence);
}

export function gap(id: string, prompt: string, accepted: string[], evidence: string): Item {
  return { id, type: "gap", prompt, accepted, evidence };
}
