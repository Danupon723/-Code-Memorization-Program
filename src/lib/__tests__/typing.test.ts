import { describe, expect, it } from "vitest";
import {
  initialState,
  nextMastery,
  normalizeCode,
  pressTab,
  stats,
  suggestion,
  typeChars,
} from "../typing";

const on = { stopOnError: true, helpers: true };
const off = { stopOnError: false, helpers: false };

describe("typing engine", () => {
  const code = "def f():\n    return 1";

  it("skips indentation after Enter when helpers are on", () => {
    const s = typeChars(initialState(), code, "def f():\n", on, 0);
    expect(s.typed).toBe("def f():\n    ");
  });

  it("does not skip indentation when helpers are off", () => {
    const s = typeChars(initialState(), code, "def f():\n", off, 0);
    expect(s.typed).toBe("def f():\n");
  });

  it("rejects wrong characters in stop-on-error mode", () => {
    const s = typeChars(initialState(), code, "dx", on, 0);
    expect(s.typed).toBe("d");
    expect(s.errors).toBe(1);
    expect(s.combo).toBe(0);
  });

  it("keeps wrong characters when stop-on-error is off", () => {
    const s = typeChars(initialState(), code, "dx", off, 0);
    expect(s.typed).toBe("dx");
  });

  it("finishes and reports stats", () => {
    const s = typeChars(initialState(), "ab", "ab", on, 1000);
    expect(s.finishedAt).toBe(1000);
    const st = stats({ ...s, startedAt: 0 }, "ab", 0);
    expect(st.accuracy).toBe(100);
    expect(st.progress).toBe(1);
  });

  it("Tab completes a word after two letters", () => {
    const s0 = typeChars(initialState(), code, "def f():\n    re", on, 0);
    expect(suggestion(code, s0.typed)).toEqual({ typedPart: "re", rest: "turn" });
    const s1 = pressTab(s0, code, on, 0);
    expect(s1.typed.endsWith("return")).toBe(true);
  });

  it("normalizes tabs, CRLF and trailing spaces", () => {
    expect(normalizeCode("a  \r\n\tb\n\n")).toBe("a\n    b");
  });

  it("mastery grows toward the score", () => {
    expect(nextMastery(0, 0, 60, 100)).toBe(70);
    expect(nextMastery(70, 1, 60, 100)).toBe(82);
  });
});
