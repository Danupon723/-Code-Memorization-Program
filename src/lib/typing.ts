/**
 * Pure typing engine for "ghost" practice: the target code is shown faded
 * and the user types over it.
 */

export interface TypingState {
  /** what the user has typed so far (a prefix-length string of the target) */
  typed: string;
  keystrokes: number;
  errors: number;
  combo: number;
  maxCombo: number;
  startedAt: number | null;
  finishedAt: number | null;
  /** index of the last rejected keystroke, for the shake animation */
  lastErrorAt: number | null;
}

export interface TypingOptions {
  /** wrong characters are rejected until the right one is typed */
  stopOnError: boolean;
  /** auto-skip indentation after Enter, Tab completes words */
  helpers: boolean;
}

export function normalizeCode(code: string): string {
  return code
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "    ")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export function initialState(): TypingState {
  return {
    typed: "",
    keystrokes: 0,
    errors: 0,
    combo: 0,
    maxCombo: 0,
    startedAt: null,
    finishedAt: null,
    lastErrorAt: null,
  };
}

function skipIndent(target: string, typed: string): string {
  let j = typed.length;
  let out = typed;
  while (target[j] === " ") {
    out += " ";
    j++;
  }
  return out;
}

/** Type characters one by one. */
export function typeChars(
  s: TypingState,
  target: string,
  chars: string,
  opts: TypingOptions,
  now: number,
): TypingState {
  if (s.finishedAt) return s;
  let { typed, keystrokes, errors, combo, maxCombo, lastErrorAt } = s;
  for (const ch of chars) {
    if (typed.length >= target.length) break;
    const want = target[typed.length];
    keystrokes++;
    const ok = ch === want;
    if (ok) {
      combo++;
      maxCombo = Math.max(maxCombo, combo);
      typed += ch;
      if (ch === "\n" && opts.helpers && typed === target.slice(0, typed.length)) {
        typed = skipIndent(target, typed);
      }
    } else {
      errors++;
      combo = 0;
      lastErrorAt = typed.length;
      if (!opts.stopOnError) typed += ch;
    }
  }
  const done = typed === target;
  return {
    typed,
    keystrokes,
    errors,
    combo,
    maxCombo,
    lastErrorAt,
    startedAt: s.startedAt ?? now,
    finishedAt: done ? now : null,
  };
}

export function backspace(s: TypingState): TypingState {
  if (s.finishedAt || !s.typed) return s;
  return { ...s, typed: s.typed.slice(0, -1), combo: 0 };
}

const WORD = /[\w$-]/;

export interface Suggestion {
  typedPart: string;
  rest: string;
}

/** The word under the cursor, once 2+ characters of it are typed correctly. */
export function suggestion(target: string, typed: string): Suggestion | null {
  const p = typed.length;
  if (typed !== target.slice(0, p)) return null;
  let a = p;
  let b = p;
  while (a > 0 && WORD.test(target[a - 1])) a--;
  while (b < target.length && WORD.test(target[b])) b++;
  if (p - a < 2 || b <= p) return null;
  return { typedPart: target.slice(a, p), rest: target.slice(p, b) };
}

/**
 * Tab key: completes the current word when 2+ letters are typed, otherwise
 * skips over a run of spaces. Completed characters count as correct but do
 * not raise the combo.
 */
export function pressTab(
  s: TypingState,
  target: string,
  opts: TypingOptions,
  now: number,
): TypingState {
  if (s.finishedAt || !opts.helpers) return s;
  const sug = suggestion(target, s.typed);
  let add = "";
  if (sug) add = sug.rest;
  else if (s.typed === target.slice(0, s.typed.length) && target[s.typed.length] === " ") {
    add = skipIndent(target, s.typed).slice(s.typed.length);
  }
  if (!add) return s;
  const typed = s.typed + add;
  return {
    ...s,
    typed,
    startedAt: s.startedAt ?? now,
    finishedAt: typed === target ? now : null,
  };
}

export function correctCount(target: string, typed: string): number {
  let n = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) n++;
  return n;
}

export interface Stats {
  wpm: number;
  accuracy: number;
  seconds: number;
  progress: number;
}

export function stats(s: TypingState, target: string, now: number): Stats {
  const end = s.finishedAt ?? now;
  const ms = s.startedAt ? Math.max(end - s.startedAt, 1000) : 0;
  const correct = correctCount(target, s.typed);
  const wpm = ms ? Math.round(correct / 5 / (ms / 60000)) : 0;
  const accuracy = s.keystrokes
    ? Math.max(0, Math.round(((s.keystrokes - s.errors) / s.keystrokes) * 100))
    : 100;
  return {
    wpm,
    accuracy,
    seconds: s.startedAt ? Math.round((end - s.startedAt) / 1000) : 0,
    progress: target.length ? correct / target.length : 0,
  };
}

/** Index of the line the cursor is on. */
export function currentLine(typed: string): number {
  let n = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === "\n") n++;
  return n;
}

/**
 * Memory level 0–100. A session scores mostly on accuracy with a little
 * speed; mastery moves 40% of the way toward each new score.
 */
export function nextMastery(prev: number, practiceCount: number, wpm: number, accuracy: number): number {
  const score = accuracy * 0.8 + (Math.min(wpm, 60) / 60) * 20;
  const next = practiceCount === 0 ? score * 0.7 : prev * 0.6 + score * 0.4;
  return Math.max(0, Math.min(100, Math.round(next)));
}
