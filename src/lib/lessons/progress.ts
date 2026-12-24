import { LESSON_LANGS, LESSONS, type Level } from "./content";
import type { Run } from "./engine";

/** Levels passed per lesson id, 0-3. */
export type LessonProgress = Record<string, number>;

/** Writing from memory only counts without help. */
export function countsAsPassed(r: Run): boolean {
  return r.finishedAt !== null && (r.level < 2 || r.helped === 0);
}

export function earnedLevel(r: Run, before: number): number {
  return countsAsPassed(r) ? Math.max(before, r.level + 1) : before;
}

export type NextStep = { kind: "level"; level: Level } | { kind: "lesson"; id: string } | { kind: "category" };

export function nextStep(id: string, level: Level): NextStep {
  if (level < 2) return { kind: "level", level: (level + 1) as Level };
  const { lessons } = LESSON_LANGS[LESSONS[id].lang];
  const next = lessons[lessons.indexOf(id) + 1];
  return next ? { kind: "lesson", id: next } : { kind: "category" };
}
