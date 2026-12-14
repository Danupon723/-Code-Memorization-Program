import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/** Editor chrome uses the app's CSS variables, so it follows dark/light. */
export const appTheme = EditorView.theme({
  "&": { backgroundColor: "var(--panel)", color: "var(--ink)" },
  ".cm-content": { fontFamily: "var(--font-code), monospace", caretColor: "var(--acc)", padding: "12px 0" },
  ".cm-gutters": { backgroundColor: "var(--panel)", color: "var(--ghost)", border: "none" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--chip) 70%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--chip)", color: "var(--acc)" },
  ".cm-cursor": { borderLeftColor: "var(--acc)", borderLeftWidth: "2px" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in srgb, var(--acc2) 30%, transparent) !important",
  },
  ".cm-tooltip": { backgroundColor: "var(--panel)", border: "1px solid var(--line)", borderRadius: "8px", color: "var(--ink)" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--acc2)", color: "#fff" },
  ".cm-completionDetail": { color: "var(--mute)", fontStyle: "normal", marginLeft: "8px" },
  ".cm-completionInfo": { padding: "8px 10px" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--acc) 25%, transparent)", outline: "none" },
  ".emmet-tracker": { textDecoration: "underline dotted var(--acc)" },
});

const style = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword], color: "var(--acc2)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "#22c38e" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#e5a50a" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--ghost)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#4f8cff" },
  { tag: [t.tagName], color: "#f0506e" },
  { tag: [t.attributeName, t.propertyName], color: "#0ea5e9" },
  { tag: [t.typeName, t.className], color: "#f97316" },
  { tag: [t.definition(t.variableName)], color: "var(--ink)" },
  { tag: [t.meta, t.processingInstruction], color: "var(--mute)" },
  { tag: t.heading, fontWeight: "700", color: "var(--acc)" },
  { tag: t.link, textDecoration: "underline" },
  { tag: t.invalid, color: "var(--bad)" },
]);

export const appHighlight = syntaxHighlighting(style);
