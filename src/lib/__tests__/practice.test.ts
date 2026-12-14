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
