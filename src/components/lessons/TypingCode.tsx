"use client";

import { useState, type RefObject } from "react";
import { isHidden, isLineDone, wantedChar, type Run } from "@/lib/lessons/engine";
import { parseLesson, type TokenColor, type Word } from "@/lib/lessons/tokens";

const COLOR: Record<TokenColor, string> = {
  text: "var(--code-text)",
  keyword: "var(--syn-keyword)",
  string: "var(--syn-string)",
  number: "var(--syn-number)",
  function: "var(--syn-function)",
  attr: "var(--syn-attr)",
};
const GHOST = "var(--code-muted)";
const LINE_PX = 30;
const blank = (s: string) => s.replace(/\S/g, "_");

function WordSpan({ run, line, word, animated }: { run: Run; line: number; word: Word; animated: boolean }) {
  const lineDone = isLineDone(run, line);
  const typedTo = lineDone ? word.to : line === run.line ? run.col : 0;
  const done = typedTo >= word.to;
  const hidden = !done && isHidden(run, line, word);
  if (!animated) return <span style={{ color: done ? COLOR[word.color] : GHOST }}>{hidden ? blank(word.text) : word.text}</span>;
  return (
    <span className={done && word.key ? "ty-swept" : undefined}>
      {[...word.text].map((ch, i) => {
        const at = word.from + i;
        const typed = at < typedTo;
        const wrong = run.rejected && !lineDone && line === run.line && at === run.col;
        return (
          <span
            key={i}
            className={typed ? "ty-ink" : wrong ? `ty-wrong-${run.presses % 2}` : undefined}
            style={{ color: typed ? COLOR[word.color] : GHOST }}
          >
            {typed || !hidden ? ch : blank(ch)}
          </span>
        );
      })}
    </span>
  );
}

/** The code sheet of a lesson: ghost code, typed code on top, and a gliding caret. */
export function TypingCode({
  run,
  inputRef,
  onType,
  onHelp,
}: {
  run: Run;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onType: (text: string) => void;
  onHelp: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const lines = parseLesson(run.id);
  const finished = run.finishedAt !== null;

  return (
    <div className="relative overflow-x-auto overflow-y-hidden bg-code [scrollbar-color:var(--code-muted)_var(--code)] [scrollbar-width:thin]">
      <div
        className="ty-code relative box-border min-w-max py-3 font-mono text-codetext"
        style={{ height: lines.length * LINE_PX + 24, lineHeight: `${LINE_PX}px` }}
      >
        <div aria-hidden="true">
          {lines.map((l, i) => {
            const current = !finished && i === run.line;
            const done = isLineDone(run, i) && l.text !== "";
            return (
              <div key={i} className="flex" style={{ height: LINE_PX, background: current ? "var(--code-active)" : undefined }}>
                <span
                  className="flex w-(--gutter) shrink-0 items-center justify-end pr-2 text-[13px] min-[761px]:pr-3.5"
                  style={{ color: current ? "var(--code-text)" : GHOST }}
                >
                  {done ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--syn-keyword)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path className="ty-check" pathLength={1} d="M4 13l5 5L20 6" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="whitespace-pre pr-1.5">
                  {l.words.map((w) => (
                    <WordSpan key={w.from} run={run} line={i} word={w} animated={i === run.line || i === run.line - 1} />
                  ))}
                  {current && wantedChar(run) === "\n" && <span className="ty-enter pl-1.5 text-[var(--syn-keyword)]">↵</span>}
                </span>
              </div>
            );
          })}
        </div>
        {!finished && (
          <span
            aria-hidden="true"
            className={`ty-caret absolute top-[15px] h-6 w-0.5 bg-[var(--syn-keyword)] ${focused ? "ty-caret-on" : "opacity-45"}`}
            style={{ transform: `translate(${run.col}ch, ${run.line * LINE_PX}px)` }}
          />
        )}
        <textarea
          ref={inputRef}
          aria-label="พิมพ์โค้ดตามเงาที่นี่ กด Tab ให้ช่วยเติมคำ กด Esc เพื่อออกจากช่องพิมพ์"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onInput={(e) => {
            const text = e.currentTarget.value;
            e.currentTarget.value = "";
            if (text) onType(text);
          }}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Tab" && !e.shiftKey && !finished) {
              e.preventDefault();
              onHelp();
            } else if (e.key === "Escape") e.currentTarget.blur();
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 h-full w-full cursor-text resize-none border-0 p-0 text-base opacity-0"
        />
      </div>
    </div>
  );
}

export function ThaiLayoutWarning() {
  return (
    <strong role="alert" className="font-semibold text-bad">
      แป้นพิมพ์ยังเป็นภาษาไทย เปลี่ยนเป็นอังกฤษก่อนนะ
    </strong>
  );
}
