import { describe, expect, it } from "vitest";
import { Text } from "@codemirror/state";
import { cleanBeforeCursor, commonPrefix, detectIndent, normalizeTyped } from "../editor/practice";

describe("practice helpers", () => {
  it("commonPrefix", () => {
    expect(commonPrefix("const a", "const b")).toBe(6);
    expect(commonPrefix("", "x")).toBe(0);
  });
  it("normalizeTyped strips trailing spaces and newlines", () => {
    expect(normalizeTyped("a  \n  b \n\n")).toBe("a\n  b");
  });
  it("cleanBeforeCursor ignores auto-closed text after the cursor", () => {
    const lines = ["foo(bar)"];
    const doc = Text.of(["foo()"]);
    expect(cleanBeforeCursor(doc, 4, lines)).toBe(true);
    expect(cleanBeforeCursor(Text.of(["fox()"]), 4, lines)).toBe(false);
  });
  it("detectIndent", () => {
    expect(detectIndent("a\n    b")).toBe("    ");
    expect(detectIndent("a\n  b\n    c")).toBe("  ");
  });
});

import { ghostSegments } from "../editor/practice";
const join = (want: string, col: number, text: string) => {
  // rebuild the line as shown: real text with ghost pieces inserted
  let out = "";
  const segs = ghostSegments(want, col, text);
  for (let i = 0; i <= text.length; i++) {
    for (const g of segs) if (g.at === i) out += g.text;
    if (i < text.length) out += text[i];
  }
  return out;
};
describe("ghostSegments", () => {
  const want = "const roles = { admin: 'ผู้ดูแลระบบ', staff: 'พนักงาน' }";
  it("keeps the ghost when quotes/brackets are auto closed", () => {
    expect(join(want, 23, "const roles = { admin: '' }")).toBe(want);
    expect(join(want, 15, "const roles = {}")).toBe(want);
  });
  it("works for parens, arrays, template strings and tags", () => {
    expect(join("foo(bar, [1, 2])", 4, "foo()")).toBe("foo(bar, [1, 2])");
    expect(join("foo(bar, [1, 2])", 10, "foo(bar, [])")).toBe("foo(bar, [1, 2])");
    expect(join("const s = `hi ${name}`", 11, "const s = ``")).toBe("const s = `hi ${name}`");
    expect(join("<div class=\"a\">Hi</div>", 15, "<div class=\"a\"></div>")).toBe("<div class=\"a\">Hi</div>");
  });
  it("plain cases", () => {
    expect(join("abc", 1, "a")).toBe("abc");
    expect(ghostSegments("abc", 3, "abc")).toEqual([]);
  });
});
describe("ghostSegments on other lines", () => {
  it("no ghost after wrong text on a line the cursor left", () => {
    expect(ghostSegments("    Clicked {{ count }} times", 11, "</template>", false)).toEqual([]);
    expect(ghostSegments("abc", 1, "a", false)).toEqual([{ at: 1, text: "bc" }]);
  });
});

import { enterSkipTarget, overtypeTarget } from "../editor/practice";
describe("overtype pending closers", () => {
  const target = "function f() {\n  return 1;\n}";
  it("types over a } that Enter pushed down", () => {
    const doc = "function f() {\n  return 1;\n  \n}";
    const head = doc.indexOf("1;") + 2; // end of 'return 1;'
    expect(enterSkipTarget(doc.replace("\n  \n}", "\n}"), head, target)).toEqual({ from: head, to: head + 1, cursor: head + 1 });
    expect(enterSkipTarget(doc, head, target)).toEqual({ from: head, to: head + 4, cursor: head + 1 });
    expect(overtypeTarget("function f() {\n  return 1;\n}", target.length - 1, target, "}")).toBe(target.length - 1);
  });
  it("does not eat the user's own code", () => {
    const doc = "a(\nfoo)";
    expect(overtypeTarget(doc, 2, "a()\nfoo)", ")")).toBe(-1);
  });
});

describe("overtype close tags", () => {
  it("types over an auto-closed tag name", () => {
    const target = "<b>Hi</b>";
    expect(overtypeTarget("<b>Hi</b>", 5, target, "<")).toBe(5);
    expect(overtypeTarget("<b>Hi</b>", 7, target, "b")).toBe(7);
  });
});

describe("overtype only the matching token", () => {
  it("does not merge a pushed-down close tag into a new opening tag", () => {
    const target = "<template>\n  <button>";
    expect(overtypeTarget("<template>\n  \n</template>", 13, target, "<")).toBe(-1);
  });
});
