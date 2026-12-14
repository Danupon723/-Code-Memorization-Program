import { describe, expect, it } from "vitest";
import { formatNotes, parseNotes } from "../notes";
import { detectLanguage } from "../languages";

describe("notes", () => {
  it("splits line notes from the general note", () => {
    const r = parseNotes("Overview\n#3-5 loop\n#8 return\nmore");
    expect(r.noteMd).toBe("Overview\nmore");
    expect(r.lineNotes).toEqual([
      { fromLine: 2, toLine: 4, text: "loop" },
      { fromLine: 7, toLine: 7, text: "return" },
    ]);
  });
  it("round-trips", () => {
    const r = parseNotes("Hi\n#1-2 a\n#4 b");
    expect(formatNotes(r.noteMd, r.lineNotes)).toBe("Hi\n#1-2 a\n#4 b");
  });
  it("keeps markdown headings", () => {
    expect(parseNotes("# Title").noteMd).toBe("# Title");
  });
});

describe("detectLanguage", () => {
  it("detects by extension", () => {
    expect(detectLanguage("a.py")).toBe("python");
    expect(detectLanguage("x.rs")).toBe("rust");
    expect(detectLanguage("App.vue", "<template><div/></template>")).toBe("vue");
  });
  it("spots Vuetify and React", () => {
    expect(detectLanguage("Card.vue", "<v-card></v-card>")).toBe("vuetify");
    expect(detectLanguage("a.js", "import x from 'react'")).toBe("react");
    expect(detectLanguage("a.tsx")).toBe("react");
  });
});
