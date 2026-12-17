export type Track = "academic" | "general";
export type Skill = "reading" | "listening";
export type QuestionType = "detail" | "mainIdea" | "trueFalse" | "match" | "meaning" | "gap";
export type Item = {
  id: string; type: QuestionType; prompt: string; choices?: string[]; accepted: string[]; evidence: string;
};
export type Section = {
  id: string; skill: Skill; title: string; paragraphs?: string[]; audio?: string; items: Item[];
};
export type PublicItem = Pick<Item, "id" | "type" | "prompt" | "choices">;
export type PublicSection = Omit<Section, "items"> & { items: PublicItem[] };
export const typeLabels: Record<QuestionType, string> = {
  detail: "Finding details", mainIdea: "Main ideas", trueFalse: "True, False or Not Given",
  match: "Matching information", meaning: "Meaning in context", gap: "Filling gaps",
};
export const nextPractice: Record<QuestionType, string> = {
  detail: "Circle the detail you need, like a name, number or reason. Look or listen for that detail, not just a word that matches.",
  mainIdea: "After each short text or clip, say its main point in one sentence. Leave out the examples.",
  trueFalse: "Find the line that proves or contradicts the statement. If there is no line either way, choose Not Given.",
  match: "Give each paragraph a two- or three-word label. Match the idea, even when the words change.",
  meaning: "Read or listen to what comes before and after the word. Try a simpler meaning and check that the sentence still makes sense.",
  gap: "Before you listen, decide if the gap needs a time, a number or a word. Check that your answer follows the instructions.",
};
