import type { Level } from "./content";
import { parseLesson, type Word } from "./tokens";

/** One attempt at a lesson. Wrong keys never move the cursor. */
export interface Run {
  id: string;
  level: Level;
  line: number;
  col: number;
  hits: number;
  misses: number;
  /** misses since the last right key */
  missesHere: number;
  combo: number;
  bestCombo: number;
  /** words filled in with Tab */
  helped: number;
  missedWords: Record<string, number>;
  startedAt: number | null;
  finishedAt: number | null;
  /** the last key was wrong */
  rejected: boolean;
  /** the last key came from a Thai keyboard layout */
  thai: boolean;
  lastKey: string;
  /** changes with every key press, to restart key and shake animations */
  presses: number;
}

export function startRun(id: string, level: Level): Run {
  return {
    id,
    level,
    line: 0,
    col: parseLesson(id)[0].indent,
    hits: 0,
    misses: 0,
    missesHere: 0,
    combo: 0,
    bestCombo: 0,
    helped: 0,
    missedWords: {},
    startedAt: null,
    finishedAt: null,
    rejected: false,
    thai: false,
    lastKey: "",
    presses: 0,
  };
}

/** The key to press next, or "" when the lesson is finished. */
export function wantedChar(r: Run): string {
  if (r.finishedAt !== null) return "";
  const { text } = parseLesson(r.id)[r.line];
  return r.col < text.length ? text[r.col] : "\n";
}

export function currentWord(r: Run): Word | undefined {
  if (r.finishedAt !== null) return undefined;
  return parseLesson(r.id)[r.line].words.find((w) => r.col >= w.from && r.col < w.to);
}

function typeChar(r: Run, ch: string, now: number): Run {
  const lines = parseLesson(r.id);
  const base = { ...r, startedAt: r.startedAt ?? now, presses: r.presses + 1, lastKey: ch };
  if (ch !== wantedChar(r)) {
    if (/[\u0E00-\u0E7F]/.test(ch)) return { ...base, rejected: true, thai: true };
    const word = currentWord(r)?.text.trim();
    return {
      ...base,
      rejected: true,
      thai: false,
      misses: r.misses + 1,
      missesHere: r.missesHere + 1,
      combo: 0,
      missedWords: word ? { ...r.missedWords, [word]: (r.missedWords[word] ?? 0) + 1 } : r.missedWords,
    };
  }
  const combo = r.combo + 1;
  const next: Run = {
    ...base,
    rejected: false,
    thai: false,
    missesHere: 0,
    hits: r.hits + 1,
    combo,
    bestCombo: Math.max(r.bestCombo, combo),
  };
  if (ch === "\n") {
    do next.line++;
    while (!lines[next.line].text);
    next.col = lines[next.line].indent;
  } else {
    next.col++;
    if (next.line === lines.length - 1 && next.col === lines[next.line].text.length) next.finishedAt = now;
  }
  return next;
}

/** Types characters in order and stops at the first wrong one. */
export function typeText(r: Run, text: string, now: number): Run {
  for (const ch of text) {
    if (r.finishedAt !== null) break;
    r = typeChar(r, ch, now);
    if (r.rejected) break;
  }
  return r;
}

/** Tab: fills in the rest of the current word (or the line break). Does not raise accuracy or combo. */
export function completeWord(r: Run, now: number): Run {
  if (r.finishedAt !== null) return r;
  const word = currentWord(r);
  const next = typeText(r, word ? word.text.slice(r.col - word.from) : "\n", now);
  return { ...next, hits: r.hits, combo: r.combo, bestCombo: r.bestCombo, helped: r.helped + 1 };
}

/** Is this word blanked out at the run's level? Two misses in a row reveal the current word. */
export function isHidden(r: Run, line: number, word: Word): boolean {
  if (!word.text.trim()) return false;
  if (r.missesHere >= 2 && line === r.line && word === currentWord(r)) return false;
  return r.level === 2 || (r.level === 1 && word.key);
}

export function isLineDone(r: Run, line: number): boolean {
  return r.finishedAt !== null || r.line > line;
}

export function accuracy(r: Run): number {
  const total = r.hits + r.misses;
  return total ? Math.round((r.hits / total) * 100) : 100;
}

export function secondsSpent(r: Run, now: number): number {
  return r.startedAt === null ? 0 : Math.max(0, Math.floor(((r.finishedAt ?? now) - r.startedAt) / 1000));
}

export function topMissed(r: Run, count = 4): [word: string, times: number][] {
  return Object.entries(r.missedWords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count);
}
