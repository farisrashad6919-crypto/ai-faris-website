"use server";

import { findStudent } from "../student-session";
import { getStore } from "../store";
import { openState, sealState } from "./crypto";
import { findItem } from "./bank";
import { applyAnswer, getResult, initialState, isDone, nextItemId, questionNumber, type PlacementResult } from "./engine";

export type PublicQuestion = { id: string; number: number; stem: string; options: string[] };

export type PlacementStep =
  | { status: "question"; state: string; question: PublicQuestion }
  | { status: "done"; result: PlacementResult; saved: boolean }
  | { status: "error"; message: string };

function questionFor(state: ReturnType<typeof initialState>): PublicQuestion | null {
  const id = nextItemId(state);
  const item = id ? findItem(id) : undefined;
  if (!item) return null;
  // Only the stem and options leave the server. Level, grammar tag and answer stay here.
  return { id: item.id, number: questionNumber(state), stem: item.stem, options: item.options };
}

export async function startPlacementAction(): Promise<PlacementStep> {
  const state = initialState();
  const question = questionFor(state);
  if (!question) return { status: "error", message: "The test is not available right now." };
  return { status: "question", state: sealState({ state, servedAt: Date.now() }), question };
}

/** Allowed gap between what the browser reports and the server clock, to cover network time. */
const LATENCY_ALLOWANCE_MS = 2000;

export async function answerPlacementAction(
  sealed: string,
  itemId: string,
  optionIndex: number,
  clientMs: number,
  studentToken?: string,
): Promise<PlacementStep> {
  const opened = openState(sealed);
  if (!opened) return { status: "error", message: "This test session expired. Please start again." };
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) {
    return { status: "error", message: "Pick one of the answers." };
  }

  // The 7 second fast-track clock is measured by the server. The browser's number is only trusted within a small
  // allowance, so a modified browser cannot claim an answer was much faster than it really was.
  const serverMs = Math.max(0, Date.now() - opened.servedAt);
  const ms = Number.isFinite(clientMs) ? Math.max(clientMs, serverMs - LATENCY_ALLOWANCE_MS) : serverMs;

  let state;
  try {
    state = applyAnswer(opened.state, itemId, optionIndex, ms);
  } catch {
    return { status: "error", message: "That answer does not match the current question." };
  }

  if (isDone(state)) {
    const result = getResult(state);
    let saved = false;
    if (studentToken) {
      const student = await findStudent(studentToken);
      if (student) {
        const store = getStore();
        await store.addAttempt({ studentId: student.id, level: result.level, breakdown: result.breakdown });
        await store.setPlacement(student.id, result.level);
        saved = true;
      }
    }
    return { status: "done", result, saved };
  }

  const question = questionFor(state);
  if (!question) return { status: "error", message: "The test could not continue." };
  return { status: "question", state: sealState({ state, servedAt: Date.now() }), question };
}
