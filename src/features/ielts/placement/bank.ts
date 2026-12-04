import raw from "./item-bank.json";
import { cefrLevels, type CefrLevel } from "../types";

export type BankItem = {
  id: string;
  level: CefrLevel;
  /** English Grammar Profile structure label. Never sent to the browser. */
  tag: string;
  stem: string;
  options: string[];
  answerIndex: number;
};

export const itemBank = raw.items as BankItem[];

export const ITEMS_PER_LEVEL_CAP = 5;

/** The first five items of each level bank, in file order. */
export function itemsForLevel(level: CefrLevel): BankItem[] {
  return itemBank.filter((item) => item.level === level).slice(0, ITEMS_PER_LEVEL_CAP);
}

export function findItem(id: string): BankItem | undefined {
  return itemBank.find((item) => item.id === id);
}

export function levelsPresent() {
  return cefrLevels.filter((level) => itemsForLevel(level).length > 0);
}
