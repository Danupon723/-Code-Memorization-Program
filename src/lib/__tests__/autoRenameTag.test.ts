import { describe, expect, it } from "vitest";
import { EditorState } from "@codemirror/state";
import { ensureSyntaxTree } from "@codemirror/language";
import { html } from "@codemirror/lang-html";
import { vue } from "@codemirror/lang-vue";
import { javascript } from "@codemirror/lang-javascript";
import { autoRenameTag } from "../editor/autoRenameTag";

function make(doc: string, lang = html({ autoCloseTags: false })) {
  const s = EditorState.create({ doc, extensions: [lang, autoRenameTag()] });
  ensureSyntaxTree(s, s.doc.length, 5000);
  return s;
}

function type(s: EditorState, from: number, to: number, insert: string) {
  return s.update({ changes: { from, to, insert }, userEvent: "input.type" }).state.doc.toString();
}

describe("autoRenameTag", () => {
  it("renames the closing tag when the opening tag changes", () => {
    const s = make("<div>hi</div>");
    expect(type(s, 4, 4, "v")).toBe("<divv>hi</divv>");
  });
  it("renames the opening tag when the closing tag changes", () => {
    const s = make("<p>x</p>");
    expect(type(s, 6, 7, "b")).toBe("<b>x</b>");
  });
  it("handles nested tags with the same name", () => {
    const s = make("<div><div>a</div></div>");
    expect(type(s, 1, 4, "section")).toBe("<section><div>a</div></section>");
  });
  it("works in vue templates with dashes", () => {
    const s = make('<template>\n  <v-btn color="primary">Go</v-btn>\n</template>', vue());
    const i = '<template>\n  <v-btn'.length;
    expect(type(s, i, i, "-x")).toContain("<v-btn-x color=\"primary\">Go</v-btn-x>");
  });
  it("leaves the close tag alone while a new tag is being typed", () => {
    const s = make('<template>\n  <v-list>\n    <v-list\n  </v-list>\n</template>', vue());
    const i = '<template>\n  <v-list>\n    <v-list'.length;
    expect(type(s, i, i, "-")).toContain("<v-list-\n  </v-list>");
  });
  it("works in JSX", () => {
    const s = make("const a = <div>x</div>;", javascript({ jsx: true }));
    expect(type(s, 14, 14, "v")).toBe("const a = <divv>x</divv>;");
  });
  it("leaves plain text edits alone", () => {
    const s = make("<div>hi</div>");
    expect(type(s, 6, 6, "!")).toBe("<div>h!i</div>");
  });
});

import { openedTag } from "../editor/autoRenameTag";
describe("openedTag (vue auto close fallback)", () => {
  it("closes tags with vue attributes", () => {
    expect(openedTag('  <button @click="count++">', "")).toBe("button");
    expect(openedTag('<v-btn :to="a > b">', "")).toBe("v-btn");
  });
  it("skips plain, void, self-closed and already closed tags", () => {
    expect(openedTag("<button>", "")).toBe(null);
    expect(openedTag('<input v-model="x">', "")).toBe(null);
    expect(openedTag('<v-icon :icon="i" />', "")).toBe(null);
    expect(openedTag('<b @click="x">', "</b>")).toBe(null);
  });
});

describe("openedTag vue blocks", () => {
  it("closes script/style blocks once", () => {
    expect(openedTag("<script setup>", "", "")).toBe("script");
    expect(openedTag("<script setup>", "", "\n</script>")).toBe(null);
  });
});
