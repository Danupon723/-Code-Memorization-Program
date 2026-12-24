import {
  EditorSelection,
  EditorState,
  Prec,
  RangeSetBuilder,
  StateEffect,
  StateField,
  type Extension,
  type Text,
  type Transaction,
} from "@codemirror/state";
import {
  Decoration,
  EditorView,
  WidgetType,
  keymap,
  type DecorationSet,
} from "@codemirror/view";
import { insertNewlineAndIndent } from "@codemirror/commands";
import {
  closeCompletion,
  completionStatus,
  selectedCompletion,
  type Completion,
  type CompletionSource,
} from "@codemirror/autocomplete";

/**
 * Practice mode on a real CodeMirror editor: the user types into an empty
 * document while the target code is drawn as faded "ghost" text. Helpers
 * (autocomplete, close brackets, tags, Emmet) work as in the normal editor;
 * whatever they produce counts as correct when it matches the target.
 */

export function targetLines(target: string): string[] {
  return target.split("\n");
}

/** Length of the common prefix of the document and the target. */
export function commonPrefix(doc: string, target: string): number {
  const n = Math.min(doc.length, target.length);
  let i = 0;
  while (i < n && doc.charCodeAt(i) === target.charCodeAt(i)) i++;
  return i;
}

export function normalizeTyped(doc: string): string {
  return doc
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

/** Is everything before the cursor equal to the target (line by line)? */
export function cleanBeforeCursor(doc: Text, head: number, lines: string[]): boolean {
  const cur = doc.lineAt(head);
  for (let n = 1; n < cur.number; n++) {
    const want = lines[n - 1];
    if (want === undefined) return false;
    if (doc.line(n).text.replace(/\s+$/, "") !== want) return false;
  }
  const col = head - cur.from;
  const want = lines[cur.number - 1] ?? "";
  return cur.text.slice(0, col) === want.slice(0, col);
}

/** Marks a refused wrong key (stop on error). */
export const rejectedEffect = StateEffect.define<null>();

// ---------- ghost text ----------

/**
 * Where to draw the faded rest of a target line. `col` is the cursor column
 * (or the end of a line the cursor is not on). Text after the cursor (put
 * there by auto close of quotes, brackets or tags) is matched into the rest
 * of the target, and the ghost is drawn in the gaps between those characters,
 * so the line still reads as the full target.
 */
export function ghostSegments(
  want: string,
  col: number,
  text: string,
  cursorLine = true,
): { at: number; text: string }[] {
  const rest = want.slice(col);
  if (!rest) return [];
  // a line the cursor left: only continue it when what is there is right
  if (!cursorLine && !want.startsWith(text)) return [];
  const after = text.slice(col);
  if (!after) return [{ at: col, text: rest }];
  // match the characters after the cursor into `rest`, from the end
  const pos: number[] = new Array(after.length);
  let j = rest.length - 1;
  for (let i = after.length - 1; i >= 0; i--) {
    while (j >= 0 && rest[j] !== after[i]) j--;
    if (j < 0) return [];
    pos[i] = j--;
  }
  const out: { at: number; text: string }[] = [];
  let from = 0;
  for (let i = 0; i <= after.length; i++) {
    const to = i < after.length ? pos[i] : rest.length;
    if (to > from) out.push({ at: col + i, text: rest.slice(from, to) });
    from = to + 1;
  }
  return out;
}

class GhostWidget extends WidgetType {
  constructor(
    readonly text: string,
    /** set when a wrong key was just refused here; counts up to restart the shake */
    readonly refused: number,
  ) {
    super();
  }
  eq(other: GhostWidget) {
    return other.text === this.text && other.refused === this.refused;
  }
  toDOM() {
    const s = document.createElement("span");
    s.className = "cm-ghost";
    if (this.refused) {
      const wrong = document.createElement("span");
      wrong.className = "ty-wrong-0";
      wrong.textContent = this.text.slice(0, 1);
      s.append(wrong, this.text.slice(1));
    } else s.textContent = this.text;
    return s;
  }
  ignoreEvent() {
    return false;
  }
}

class GhostBlockWidget extends WidgetType {
  constructor(
    readonly lines: string[],
    readonly firstNumber: number,
  ) {
    super();
  }
  eq(other: GhostBlockWidget) {
    return other.firstNumber === this.firstNumber && other.lines.join("\n") === this.lines.join("\n");
  }
  toDOM() {
    const wrap = document.createElement("div");
    wrap.className = "cm-ghost-block";
    for (const l of this.lines) {
      const d = document.createElement("div");
      d.className = "cm-ghost-line";
      d.textContent = l || "​";
      wrap.appendChild(d);
    }
    return wrap;
  }
  ignoreEvent() {
    return false;
  }
}

const badMark = Decoration.mark({ class: "cm-bad" });

function buildDecorations(state: EditorState, lines: string[], refused = 0): DecorationSet {
  const b = new RangeSetBuilder<Decoration>();
  const doc = state.doc;
  const head = state.selection.main.head;
  const curLine = doc.lineAt(head).number;
  for (let n = 1; n <= doc.lines; n++) {
    const line = doc.line(n);
    const want = lines[n - 1];
    const text = line.text;
    // wrong characters (only before the cursor on the cursor line)
    const upto = n === curLine ? head - line.from : text.length;
    const marks: [number, number][] = [];
    if (want !== undefined) {
      let start = -1;
      for (let c = 0; c < upto; c++) {
        const bad = c >= want.length ? text[c] !== " " : text[c] !== want[c];
        if (bad && start < 0) start = c;
        if (!bad && start >= 0) {
          marks.push([start, c]);
          start = -1;
        }
      }
      if (start >= 0) marks.push([start, upto]);
    } else if (text.trim()) {
      marks.push([0, upto]);
    }
    // ghost for the rest of this line
    const ghosts =
      want === undefined
        ? []
        : n === curLine
          ? ghostSegments(want, head - line.from, text)
          : ghostSegments(want, text.length, text, false);
    // emit in position order
    const items: { from: number; to: number; deco: Decoration }[] = marks.map(([a, z]) => ({
      from: line.from + a,
      to: line.from + z,
      deco: badMark,
    }));
    for (const g of ghosts) {
      const at = line.from + g.at;
      items.push({ from: at, to: at, deco: Decoration.widget({ widget: new GhostWidget(g.text, at === head ? refused : 0), side: 1 }) });
    }
    items.sort((x, y) => x.from - y.from || x.to - y.to);
    for (const it of items) b.add(it.from, it.to, it.deco);
  }
  if (lines.length > doc.lines) {
    b.add(
      doc.length,
      doc.length,
      Decoration.widget({
        widget: new GhostBlockWidget(lines.slice(doc.lines), doc.lines + 1),
        side: 1,
        block: true,
      }),
    );
  }
  return b.finish();
}

function ghostField(lines: string[]) {
  let refused = 0;
  // a StateField (not a ViewPlugin) because the remaining lines are a block widget
  return StateField.define<DecorationSet>({
    create: (state) => buildDecorations(state, lines),
    update(deco, tr) {
      if (tr.effects.some((e) => e.is(rejectedEffect))) return buildDecorations(tr.state, lines, ++refused);
      return tr.docChanged || tr.selection ? buildDecorations(tr.state, lines) : deco;
    },
    provide: (f) => EditorView.decorations.from(f),
  });
}

// ---------- ink effect on what was just typed ----------

// Two marks used in turn, so that the browser restarts the animation. The class
// only animates colours: CodeMirror measures the caret position from this text.
const inkMarks = [0, 1].map((n) => Decoration.mark({ class: `cm-ink cm-ink-${n}` }));

const inkField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    if (!tr.docChanged) return deco;
    if (!tr.isUserEvent("input")) return Decoration.none;
    const b = new RangeSetBuilder<Decoration>();
    const doc = tr.newDoc;
    tr.changes.iterChangedRanges((_fromA, _toA, from, to) => {
      // a mark cannot be animated across a line break
      if (to > from && to - from < 40 && !doc.sliceString(from, to).includes("\n")) b.add(from, to, inkMarks[from % 2]);
    });
    return b.finish();
  },
  provide: (f) => EditorView.decorations.from(f),
});

// ---------- Enter: match the target's indentation ----------

function setIndent(state: EditorState, lineNo: number, indent: string) {
  const line = state.doc.line(lineNo);
  const cur = /^\s*/.exec(line.text)![0];
  if (cur === indent) return null;
  return { from: line.from, to: line.from + cur.length, insert: indent };
}

let draftingEnter = false;

/** Text that helpers insert ahead of the cursor: closers, quotes, close tags. */
export function onlyAutoInserted(text: string): boolean {
  return text.replace(/<\/[\w.:-]*>/g, "").replace(/[\s)\]}>;,'"`]/g, "") === "";
}

/**
 * Where typing `ch` at `head` should "type over" a character that a helper
 * already put ahead of the cursor, possibly on a following line (like a `}`
 * pushed down by Enter). Returns the position of that character, or -1.
 */
export function overtypeTarget(doc: string, head: number, target: string, ch: string): number {
  if (ch.length !== 1 || /\s/.test(ch) || target[head] !== ch) return -1;
  if (doc.slice(0, head) !== target.slice(0, head)) return -1;
  let q = head;
  while (q < doc.length && /\s/.test(doc[q])) q++;
  if (doc[q] !== ch) return -1;
  // inside a close tag that auto close wrote (`</di|v>`), its name counts too
  let tail = doc.slice(head);
  const open = /<\/?[\w.:-]*$/.exec(doc.slice(0, head));
  if (open && q === head) tail = open[0] + tail;
  if (!onlyAutoInserted(tail)) return -1;
  // the whole token there (a bracket, or a close tag) must be what the target has here
  const tag = /^[^<>\s]*>/.exec(doc.slice(q));
  const token = open && q === head && tag ? tag[0] : /^<\/[\w.:-]*>/.exec(doc.slice(q))?.[0] ?? doc[q];
  if (target.slice(head, head + token.length) !== token) return -1;
  return q;
}

/**
 * Enter where the next target line is already below the cursor (a close
 * bracket or tag that auto close pushed down): returns the edit that moves
 * there, dropping blank lines in between, or null.
 */
export function enterSkipTarget(
  doc: string,
  head: number,
  target: string,
): { from: number; to: number; cursor: number } | null {
  if (target[head] !== "\n" || doc.slice(0, head) !== target.slice(0, head)) return null;
  const after = doc.slice(head);
  if (!after.includes("\n") || !onlyAutoInserted(after)) return null;
  const nl = after.indexOf("\n");
  if (after.slice(0, nl).trim()) return null;
  // first non-blank line below
  let start = head + nl + 1;
  while (true) {
    const end = doc.indexOf("\n", start);
    const text = doc.slice(start, end < 0 ? doc.length : end);
    if (text.trim() || end < 0) break;
    start = end + 1;
  }
  const nextDoc = doc.slice(start).split("\n")[0];
  const nextT = target.slice(head + 1).split("\n")[0];
  if (!nextDoc.trim() || nextDoc.trim() !== nextT.trim()) return null;
  const want = /^\s*/.exec(nextT)![0];
  const have = /^\s*/.exec(nextDoc)![0].length;
  // replace [head, start + indentation) with "\n" + the target's indentation
  return { from: head, to: start + have, cursor: head + 1 + want.length };
}

function overtypeHandler(target: string) {
  return EditorView.inputHandler.of((view, from, to, text) => {
    if (from !== to || view.composing) return false;
    const doc = view.state.doc.toString();
    const q = overtypeTarget(doc, from, target, text);
    if (q < 0 || q === from) return q === from ? moveOver(view, from, text) : false;
    view.dispatch({
      changes: { from, to: q + 1, insert: text },
      selection: { anchor: from + 1 },
      userEvent: "input.type",
      scrollIntoView: true,
    });
    return true;
  });
}

function moveOver(view: EditorView, at: number, text: string): boolean {
  view.dispatch({
    changes: { from: at, to: at + 1, insert: text },
    selection: { anchor: at + 1 },
    userEvent: "input.type",
    scrollIntoView: true,
  });
  return true;
}

function enterMatchingTarget(lines: string[]) {
  return (view: EditorView): boolean => {
    // let the autocomplete popup take Enter first, like VS Code, unless the
    // word is already typed in full (then Enter means a new line)
    if (completionStatus(view.state) === "active") {
      const sel = selectedCompletion(view.state);
      const head = view.state.selection.main.head;
      const line = view.state.doc.lineAt(head);
      const word = /[\w$-]+$/.exec(line.text.slice(0, head - line.from))?.[0];
      if (!sel || sel.label !== word) return false;
      closeCompletion(view);
    }
    const skip = enterSkipTarget(view.state.doc.toString(), view.state.selection.main.head, lines.join("\n"));
    if (skip) {
      const indent = lines.join("\n").slice(skip.from + 1, skip.cursor);
      view.dispatch({
        changes: { from: skip.from, to: skip.to, insert: "\n" + indent },
        selection: { anchor: skip.cursor },
        scrollIntoView: true,
        userEvent: "input",
      });
      return true;
    }
    // run the normal Enter without dispatching, then fix the indentation to
    // match the target, and dispatch both as one edit (so stop-on-error sees
    // the final result, not the language's guess)
    // (state.update runs transaction filters, so skip ours for this draft)
    let base: Transaction | null = null;
    draftingEnter = true;
    try {
      insertNewlineAndIndent({ state: view.state, dispatch: (tr) => (base = tr) });
    } finally {
      draftingEnter = false;
    }
    if (!base) return false;
    const tr = base as Transaction;
    const st = tr.state;
    const head = st.selection.main.head;
    const ln = st.doc.lineAt(head).number;
    const fixes = [];
    const want = lines[ln - 1];
    if (want !== undefined) {
      const c = setIndent(st, ln, /^\s*/.exec(want)![0]);
      if (c) fixes.push(c);
    }
    if (ln < st.doc.lines) {
      const pushed = st.doc.line(ln + 1).text.trim();
      if (pushed) {
        // use the indentation of the first matching line in the target below the cursor
        const match = lines.slice(ln).find((l) => l.trim() === pushed);
        if (match !== undefined) {
          const c = setIndent(st, ln + 1, /^\s*/.exec(match)![0]);
          if (c) fixes.push(c);
        }
      }
    }
    const fix = st.changes(fixes);
    const final = st.update({ changes: fix }).state;
    const cursorLine = final.doc.line(ln);
    const indent = /^\s*/.exec(cursorLine.text)![0].length;
    view.dispatch({
      changes: tr.changes.compose(fix),
      selection: EditorSelection.cursor(cursorLine.from + indent),
      userEvent: "input",
      scrollIntoView: true,
    });
    return true;
  };
}

// ---------- completion from the ghost code ----------

/** Words in the target code, offered like VS Code's "words in file". */
export function targetWordsSource(target: string): CompletionSource {
  const words = new Set<string>();
  for (const m of target.matchAll(/[A-Za-z_$][\w$-]*[\w$]|[A-Za-z_$]/g)) {
    if (m[0].length >= 3) words.add(m[0]);
  }
  const options: Completion[] = [...words].map((w) => ({ label: w, type: "text", boost: -1 }));
  return (ctx) => {
    const w = ctx.matchBefore(/[\w$-]+/);
    if (!w || w.to - w.from < 1) return null;
    return { from: w.from, options, validFor: /^[\w$-]*$/ };
  };
}

// ---------- stop on error ----------

function blocksTyping(tr: Transaction, lines: string[]) {
  if (!tr.docChanged) return false;
  if (!(tr.isUserEvent("input") || tr.isUserEvent("delete"))) return false;
  if (tr.isUserEvent("delete")) return false;
  const before = cleanBeforeCursor(tr.startState.doc, tr.startState.selection.main.head, lines);
  if (!before) return false;
  return !cleanBeforeCursor(tr.state.doc, tr.state.selection.main.head, lines);
}

export interface PracticeEdit {
  error: boolean;
  keystroke: boolean;
  /** the character that was typed ("\n" for Enter) */
  key: string;
}

function typedKey(tr: Transaction): string {
  let key = "";
  tr.changes.iterChanges((_fromA, _toA, _fromB, _toB, inserted) => {
    key ||= inserted.sliceString(0, 1);
  });
  return key;
}

export interface PracticeHooks {
  /** called for every user edit */
  onEdit: (info: PracticeEdit) => void;
}

/**
 * Extensions for the practice editor. Helper extensions (language,
 * autocomplete…) are added by the caller.
 */
export function practiceExtensions(
  target: string,
  opts: { stopOnError: boolean; helpers: boolean },
  hooks: PracticeHooks,
): Extension[] {
  const lines = targetLines(target);
  return [
    ghostField(lines),
    inkField,
    Prec.highest(keymap.of([{ key: "Enter", run: enterMatchingTarget(lines) }])),
    Prec.highest(overtypeHandler(target)),
    // no paste / drop: practice means typing
    EditorState.transactionFilter.of((tr) => {
      if (draftingEnter) return tr;
      if (tr.isUserEvent("input.paste") || tr.isUserEvent("input.drop")) return [];
      if (opts.stopOnError && blocksTyping(tr, lines)) {
        hooks.onEdit({ error: true, keystroke: true, key: typedKey(tr) });
        return { effects: rejectedEffect.of(null) };
      }
      return tr;
    }),
    EditorView.updateListener.of((u) => {
      for (const tr of u.transactions) {
        if (!tr.docChanged || !tr.isUserEvent("input")) continue;
        const was = cleanBeforeCursor(tr.startState.doc, tr.startState.selection.main.head, lines);
        const now = cleanBeforeCursor(tr.state.doc, tr.state.selection.main.head, lines);
        hooks.onEdit({ error: was && !now, keystroke: true, key: typedKey(tr) });
      }
    }),
    EditorView.theme({
      ".cm-ghost": { color: "var(--code-muted)", pointerEvents: "none" },
      ".cm-ghost-block": { color: "var(--code-muted)", pointerEvents: "none", whiteSpace: "pre" },
      ".cm-ghost-line": { padding: "0 2px 0 6px" },
      ".cm-bad": {
        backgroundColor: "color-mix(in srgb, var(--code-bad) 35%, transparent)",
        borderBottom: "2px solid var(--code-bad)",
        borderRadius: "2px",
      },
    }),
  ];
}

/** Indent unit used by the target code (2 or 4 spaces). */
export function detectIndent(target: string): string {
  let min = 0;
  for (const l of target.split("\n")) {
    const n = /^ */.exec(l)![0].length;
    if (n > 0 && (min === 0 || n < min)) min = n;
  }
  return min >= 4 ? "    " : min === 3 ? "   " : "  ";
}
