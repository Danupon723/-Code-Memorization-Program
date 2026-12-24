import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/** Editor chrome uses the app's CSS variables, so it follows dark/light. */
export const appTheme = EditorView.theme({
  "&": { backgroundColor: "var(--code)", color: "var(--code-text)" },
  ".cm-content": { fontFamily: "var(--font-code), monospace", caretColor: "var(--syn-keyword)", padding: "12px 0" },
  ".cm-gutters": { backgroundColor: "var(--code)", color: "var(--code-muted)", border: "none" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--code-text) 5%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--code-active)", color: "var(--code-text)" },
  ".cm-cursor": { borderLeftColor: "var(--acc)", borderLeftWidth: "2px" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in srgb, var(--syn-keyword) 30%, transparent) !important",
  },
  ".cm-tooltip": { backgroundColor: "var(--panel)", border: "1px solid var(--ink)", borderRadius: "4px", color: "var(--ink)" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--acc)", color: "var(--onacc)" },
  ".cm-completionDetail": { color: "var(--mute)", fontStyle: "normal", marginLeft: "8px" },
  ".cm-completionInfo": { padding: "8px 10px" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--acc) 25%, transparent)", outline: "none" },
  ".emmet-tracker": { textDecoration: "underline dotted var(--acc)" },
});

const style = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword], color: "var(--syn-keyword)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--syn-string)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--syn-number)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--code-muted)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--syn-function)" },
  { tag: [t.tagName], color: "var(--syn-keyword)" },
  { tag: [t.attributeName, t.propertyName], color: "var(--syn-attr)" },
  { tag: [t.typeName, t.className], color: "var(--syn-function)" },
  { tag: [t.definition(t.variableName)], color: "var(--code-text)" },
  { tag: [t.meta, t.processingInstruction], color: "var(--code-muted)" },
  { tag: t.heading, fontWeight: "700", color: "var(--syn-keyword)" },
  { tag: t.link, textDecoration: "underline" },
  { tag: t.invalid, color: "var(--code-bad)" },
]);

export const appHighlight = syntaxHighlighting(style);
