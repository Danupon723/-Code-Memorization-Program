import { describe, expect, it } from "vitest";
import { DICT, LESSON_LANGS, LESSONS, WARMUP_ID, type Level } from "../lessons/content";
import { accuracy, completeWord, isHidden, startRun, topMissed, typeText, wantedChar, type Run } from "../lessons/engine";
import { keyFor } from "../lessons/keyboard";
import { parseLesson } from "../lessons/tokens";
import { earnedLevel, nextStep } from "../lessons/progress";

/** Type a lesson the way a person does: Enter between lines, no indentation. */
function playThrough(id: string, level: Level = 0): Run {
  let r = startRun(id, level);
  LESSONS[id].code
    .split("\n")
    .filter((l) => l)
    .forEach((l, i) => {
      if (i) r = typeText(r, "\n", 1000);
      r = typeText(r, l.trim(), 1000);
    });
  return r;
}

describe("lesson content", () => {
  const ids = Object.keys(LESSONS);
  it.each(ids)("%s is typable and has one note per line", (id) => {
    const { code, notes } = LESSONS[id];
    expect(code).toMatch(/^[\n\x20-\x7e]+$/);
    expect(notes).toHaveLength(code.split("\n").length);
  });

  it("every listed lesson exists and belongs to its language", () => {
    for (const [lang, l] of Object.entries(LESSON_LANGS)) for (const id of l.lessons) expect(LESSONS[id].lang).toBe(lang);
  });

  it("splits each line into words without losing characters", () => {
    for (const id of ids) {
      const text = parseLesson(id).map((l) => l.words.map((w) => w.text).join(""));
      expect(text.join("\n")).toBe(LESSONS[id].code);
    }
  });

  it("every explained word appears in some lesson", () => {
    const used = new Set(ids.flatMap((id) => parseLesson(id).flatMap((l) => l.words.filter((w) => w.key).map((w) => w.text))));
    expect(Object.keys(DICT).filter((k) => !used.has(k))).toEqual([]);
  });

  it("every character has a key on the on-screen keyboard", () => {
    for (const id of ids) for (const ch of LESSONS[id].code) expect(keyFor(ch), JSON.stringify(ch)).not.toBeNull();
  });
});

describe("lesson engine", () => {
  it.each(Object.keys(LESSONS))("%s can be finished at every level", (id) => {
    for (const lv of [0, 1, 2] as Level[]) {
      const r = playThrough(id, lv);
      expect(r.finishedAt).toBe(1000);
      expect(r.misses).toBe(0);
    }
  });

  it("skips indentation and blank lines after Enter", () => {
    let r = startRun("js2", 0);
    r = typeText(r, "const add = (a, b) => a + b;\nconst double = (n) => n * 2;\n", 0);
    expect(r.line).toBe(3);
    r = typeText(startRun("vtf2", 0), '<v-card class="pa-4" max-width="320">\n', 0);
    expect(r.col).toBe(2);
  });

  it("rejects a wrong key, resets the combo and remembers the word", () => {
    const r = typeText(startRun("js1", 0), "cox", 0);
    expect(r).toMatchObject({ col: 2, misses: 1, combo: 0, bestCombo: 2, rejected: true });
    expect(topMissed(r)).toEqual([["const", 1]]);
    expect(accuracy(r)).toBe(67);
  });

  it("a Thai key asks for the right layout and is not a mistake", () => {
    const r = typeText(startRun("js1", 0), "แ", 0);
    expect(r).toMatchObject({ thai: true, misses: 0 });
    expect(typeText(r, "c", 0).thai).toBe(false);
  });

  it("completes the current word without counting it as typed", () => {
    const r = completeWord(typeText(startRun("js1", 0), "co", 0), 0);
    expect(r).toMatchObject({ col: 5, hits: 2, combo: 2, helped: 1 });
    expect(wantedChar(r)).toBe(" ");
  });

  it("presses Enter when asked for help at the end of a line", () => {
    const r = completeWord(typeText(startRun("js1", 0), "const name = 'Mali';", 0), 0);
    expect(r).toMatchObject({ line: 1, col: 0, helped: 1 });
  });

  it("hides words by level and reveals the current one after two misses", () => {
    const word = parseLesson("js1")[0].words[0]; // const
    const name = parseLesson("js1")[0].words[2];
    expect(isHidden(startRun("js1", 0), 0, word)).toBe(false);
    expect(isHidden(startRun("js1", 1), 0, word)).toBe(true);
    expect(isHidden(startRun("js1", 1), 0, name)).toBe(false);
    expect(isHidden(startRun("js1", 2), 0, name)).toBe(true);
    expect(isHidden(typeText(typeText(startRun("js1", 2), "x", 0), "x", 0), 0, word)).toBe(false);
  });

  it("ignores input after the end", () => {
    const r = playThrough(WARMUP_ID);
    expect(typeText(r, "x", 5)).toBe(r);
    expect(completeWord(r, 5)).toBe(r);
  });
});

describe("lesson progress", () => {
  it("gives the level just finished and never lowers it", () => {
    expect(earnedLevel(playThrough("js1", 0), 0)).toBe(1);
    expect(earnedLevel(playThrough("js1", 0), 3)).toBe(3);
    expect(earnedLevel(playThrough("js1", 2), 1)).toBe(3);
  });

  it("does not count writing from memory when help was used", () => {
    expect(earnedLevel({ ...playThrough("js1", 2), helped: 1 }, 1)).toBe(1);
  });

  it("goes to the next level, then the next lesson, then the category", () => {
    expect(nextStep("js1", 0)).toEqual({ kind: "level", level: 1 });
    expect(nextStep("js1", 2)).toEqual({ kind: "lesson", id: "js2" });
    expect(nextStep("js10", 2)).toEqual({ kind: "category" });
  });
});
