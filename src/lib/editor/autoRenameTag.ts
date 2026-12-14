import { EditorState, Prec, type Extension, type TransactionSpec } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";
import type { SyntaxNode } from "@lezer/common";

/**
 * Auto rename tag: editing the name of an opening tag renames its closing
 * tag (and the other way round). Works for HTML, Vue templates and JSX by
 * reading the Lezer syntax tree of the document before the edit.
 */

const NAME = new Set(["TagName", "JSXIdentifier", "JSXBuiltin", "JSXMemberExpression", "JSXNamespacedName"]);
const OPEN = new Set(["OpenTag", "JSXOpenTag"]);
const CLOSE = new Set(["CloseTag", "JSXCloseTag"]);
const ELEMENT = new Set(["Element", "JSXElement"]);
const VALID = /^[A-Za-z][\w.:-]*$/;

/** The outermost tag-name node covering [from, to], or null. */
function nameNodeAt(state: EditorState, from: number, to: number): SyntaxNode | null {
  const tree = syntaxTree(state);
  for (const side of [-1, 1] as const) {
    let n: SyntaxNode | null = tree.resolveInner(from, side);
    let found: SyntaxNode | null = null;
    while (n) {
      if (NAME.has(n.name) && n.from <= from && n.to >= to) found = n;
      if (OPEN.has(n.name) || CLOSE.has(n.name)) break;
      n = n.parent;
    }
    if (found && found.parent && (OPEN.has(found.parent.name) || CLOSE.has(found.parent.name))) {
      return found;
    }
  }
  return null;
}

function tagName(tag: SyntaxNode): SyntaxNode | null {
  for (let c = tag.firstChild; c; c = c.nextSibling) if (NAME.has(c.name)) return c;
  return null;
}

/** Find the partner tag-name node of the given one. */
function partner(name: SyntaxNode): SyntaxNode | null {
  const tag = name.parent!;
  const el = tag.parent;
  if (!el || !ELEMENT.has(el.name)) return null;
  const isOpen = OPEN.has(tag.name);
  let other: SyntaxNode | null = null;
  for (let c = el.firstChild; c; c = c.nextSibling) {
    if (isOpen ? CLOSE.has(c.name) : OPEN.has(c.name)) other = c;
    if (!isOpen && other) break;
  }
  return other ? tagName(other) : null;
}

export function autoRenameTag(): Extension {
  return EditorState.transactionFilter.of((tr) => {
    if (!tr.docChanged || !(tr.isUserEvent("input") || tr.isUserEvent("delete"))) return tr;
    if (tr.startState.selection.ranges.length > 1) return tr;
    let change: { fromA: number; toA: number; text: string } | null = null;
    let count = 0;
    tr.changes.iterChanges((fromA, toA, _fromB, _toB, inserted) => {
      count++;
      change = { fromA, toA, text: inserted.toString() };
    });
    if (count !== 1 || !change) return tr;
    const { fromA, toA, text } = change as { fromA: number; toA: number; text: string };
    const state = tr.startState;
    const name = nameNodeAt(state, fromA, toA);
    if (!name) return tr;
    const other = partner(name);
    if (!other) return tr;
    // both tags must be finished (`<x ...>` / `</x>`): a tag still being
    // typed, like `<v-list` above `</v-list>`, is a new element, not a rename
    const closed = (n: SyntaxNode) => state.sliceDoc(n.parent!.to - 1, n.parent!.to) === ">";
    if (!closed(name) || !closed(other)) return tr;
    const oldName = state.sliceDoc(name.from, name.to);
    if (state.sliceDoc(other.from, other.to) !== oldName) return tr;
    const newName = oldName.slice(0, fromA - name.from) + text + oldName.slice(toA - name.from);
    if (!VALID.test(newName) || newName === oldName) return tr;
    const extra: TransactionSpec = { changes: { from: other.from, to: other.to, insert: newName } };
    return [tr, extra];
  });
}

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
]);

/** Tag name that a line ending in `>` opens, or null (also used by tests). */
export function openedTag(before: string, after: string, rest?: string): string | null {
  const m = /<([A-Za-z][\w.:-]*)(?:\s(?:"[^"]*"|'[^']*'|[^<>"'])*)?>$/.exec(before);
  if (!m || before.endsWith("/>")) return null;
  // only Vue blocks and tags with Vue attribute syntax (@click, :prop, v-if, #slot):
  // the HTML parser handles the rest
  const block = /^(script|style|template)$/i.test(m[1]);
  if (!block && !/\s(?:@|:|v-|#)[\w-]/.test(m[0])) return null;
  if (block && rest !== undefined && rest.includes(`</${m[1]}`)) return null;
  const name = m[1];
  if (VOID_TAGS.has(name.toLowerCase())) return null;
  if (after.trimStart().startsWith(`</${name}`)) return null;
  return name;
}

/**
 * Fallback auto close for tags whose attributes confuse the HTML parser
 * (e.g. Vue's `@click="count++"`). Runs only when the language's own
 * auto close did nothing.
 */
export function autoCloseTagFallback(): Extension {
  return Prec.low(
    EditorView.inputHandler.of((view, from, to, text) => {
      if (text !== ">" || from !== to || view.composing || view.state.readOnly) return false;
      const line = view.state.doc.lineAt(from);
      const before = line.text.slice(0, from - line.from) + ">";
      const after = line.text.slice(to - line.from);
      const name = openedTag(before, after, view.state.doc.sliceString(to));
      if (!name) return false;
      const insert = `></${name}>`;
      const skip = after.startsWith(">") ? 1 : 0;
      view.dispatch({
        changes: { from, to: to + skip, insert },
        selection: { anchor: from + 1 },
        userEvent: "input.type",
        scrollIntoView: true,
      });
      return true;
    }),
  );
}
