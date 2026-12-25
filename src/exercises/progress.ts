import { useMemo } from "react";
import { readSaved, toObject, useSaved, writeSaved } from "@/browser-storage";

// Students have no accounts yet, so their results are saved in their own browser.
const KEY = "ektuk-progress";

type Result = { marks: number; total: number }; // e.g. { marks: 4, total: 5 }
type Progress = Record<string, Result>; // the exercise's id, then its best result

// Called when a score appears. Keeps the best result, so trying again can never make it worse.
export function saveResult(exerciseId: string, result: Result) {
  const progress = toProgress(readSaved(KEY));
  const old = progress[exerciseId];
  if (old && share(old) > share(result)) return;

  writeSaved(KEY, { ...progress, [exerciseId]: result });
}

// Forgets the results of these exercises, for example when friends share one phone.
export function clearResults(exerciseIds: string[]) {
  const entries = Object.entries(toProgress(readSaved(KEY)));
  writeSaved(KEY, Object.fromEntries(entries.filter(([id]) => !exerciseIds.includes(id))));
}

// Gives a component the saved results, and updates the component when they change.
export function useProgress(): Progress {
  const text = useSaved(KEY);
  return useMemo(() => toProgress(text), [text]);
}

// Keeps only the results that have the right shape.
function toProgress(text: string | null): Progress {
  const good: Progress = {};
  for (const [id, value] of Object.entries(toObject(text))) {
    if (isResult(value)) good[id] = value;
  }
  return good;
}

// "value is Result" tells TypeScript: if this gives true, treat the value as a Result.
function isResult(value: unknown): value is Result {
  if (typeof value !== "object" || value === null) return false;
  const { marks, total } = value as Partial<Result>;
  return typeof marks === "number" && typeof total === "number" && total > 0;
}

// 4 out of 5 is 0.8. This lets us compare results even if the teacher adds questions later.
function share(result: Result) {
  return result.marks / result.total;
}