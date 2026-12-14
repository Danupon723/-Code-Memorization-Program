"use client";

import Link from "next/link";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HELPER_INFO, LANGUAGES, langMeta } from "@/lib/languages";
import { resolveHelpers } from "@/lib/helpers";
import { rangeLabel } from "@/lib/notes";
import {
  backspace,
  currentLine,
  initialState,
  nextMastery,
  normalizeCode,
  pressTab,
  stats,
  suggestion,
  typeChars,
  type TypingOptions,
  type TypingState,
} from "@/lib/typing";
import type { Snippet } from "@/lib/types";
import { useData } from "./DataProvider";
import { Markdown } from "./Markdown";
import { IconBack, IconEdit, IconNote, IconStar } from "./icons";
import { LangDot, Switch } from "./ui";

interface LineProps {
  text: string;
  num: number;
  /** what was typed for this line, including its newline if any */
  typed: string;
  /** cursor index within the line, or -1 */
  cursor: number;
  hasNewline: boolean;
  current: boolean;
  shake: boolean;
}

const Line = memo(function Line({ text, num, typed, cursor, hasNewline, current, shake }: LineProps) {
  const full = hasNewline ? text + "\n" : text;
  const spans = [];
  for (let i = 0; i < full.length; i++) {
    const want = full[i];
    let cls = "ch-todo";
    let shown = want === "\n" ? " " : want;
    if (i < typed.length) {
      if (typed[i] === want) cls = "ch-ok";
      else {
        cls = "ch-bad";
        if (want === "\n") shown = "↵";
      }
    } else if (i === cursor) cls = shake ? "ch-shake" : "ch-cur";
    spans.push(
      <span key={i} className={cls}>
        {shown}
      </span>,
    );
  }
  if (full.length === 0 && cursor === 0) spans.push(<span key="e" className="ch-cur"> </span>);
  return (
    <div className={`flex transition-colors ${current ? "bg-chip" : ""}`}>
      <span
        className={`w-12 shrink-0 select-none pr-4 text-right ${current ? "text-acc" : "text-ghost"}`}
        aria-hidden="true"
      >
        {num}
      </span>
      <span className="whitespace-pre">{spans}</span>
    </div>
  );
});

const CONFETTI = ["#3ee6a8", "#a78bfa", "#f5c518", "#38bdf8", "#f472b6"];

function splitLines(target: string) {
  const ls = target.split("\n");
  const out: { text: string; start: number; num: number; hasNewline: boolean }[] = [];
  let off = 0;
  for (let i = 0; i < ls.length; i++) {
    out.push({ text: ls[i], start: off, num: i + 1, hasNewline: i < ls.length - 1 });
    off += ls[i].length + 1;
  }
  return out;
}

function fmtTime(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function PracticeView({ snippet }: { snippet: Snippet }) {
  const { repo, settings, languages } = useData();
  const target = useMemo(() => normalizeCode(snippet.code), [snippet.code]);
  const lines = useMemo(() => splitLines(target), [target]);

  const opts: TypingOptions = { stopOnError: settings.stopOnError, helpers: settings.practiceHelpers };
  const [st, setSt] = useState<TypingState>(initialState);
  const [now, setNow] = useState(() => Date.now());
  const [focused, setFocused] = useState(false);
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const curLineRef = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const savedFor = useRef<number | null>(null);

  const pos = st.typed.length;
  const lineIdx = currentLine(st.typed);
  const done = st.finishedAt !== null;
  const s = stats(st, target, now);
  const sug = opts.helpers && !done ? suggestion(target, st.typed) : null;

  // tick the clock while practising
  useEffect(() => {
    if (!st.startedAt || done) return;
    const iv = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(iv);
  }, [st.startedAt, done]);

  // keep the current line visible
  useEffect(() => {
    curLineRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [lineIdx]);

  // save the session once per finish
  useEffect(() => {
    if (!done || !repo || savedFor.current === st.finishedAt) return;
    savedFor.current = st.finishedAt;
    const fin = stats(st, target, st.finishedAt!);
    const mastery = nextMastery(snippet.mastery, snippet.practiceCount, fin.wpm, fin.accuracy);
    setResult({ before: snippet.mastery, after: mastery });
    void repo.addSession({
      snippetId: snippet.id,
      language: snippet.language,
      mode: "ghost",
      wpm: fin.wpm,
      accuracy: fin.accuracy,
      errors: st.errors,
      durationSec: fin.seconds,
      finishedAt: st.finishedAt!,
    });
    void repo.updateSnippet(snippet.id, {
      mastery,
      bestWpm: Math.max(snippet.bestWpm, fin.wpm),
      bestAccuracy: Math.max(snippet.bestAccuracy, fin.accuracy),
      practiceCount: snippet.practiceCount + 1,
      lastPracticedAt: st.finishedAt!,
    });
  }, [done, repo, st, target, snippet]);

  const focus = () => setTimeout(() => taRef.current?.focus(), 30);

  const restart = useCallback(() => {
    setSt(initialState());
    setResult(null);
    setNow(Date.now());
    focus();
  }, []);

  const apply = (next: TypingState) => {
    if (next.errors > st.errors && opts.stopOnError) {
      setShake(true);
      setTimeout(() => setShake(false), 260);
    }
    setNow(Date.now());
    setSt(next);
  };

  const onInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    if (composing.current) return;
    const v = e.currentTarget.value;
    e.currentTarget.value = "";
    if (v) apply(typeChars(st, target, v.replace(/\r/g, ""), opts, Date.now()));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      apply(typeChars(st, target, "\n", opts, Date.now()));
    } else if (e.key === "Tab") {
      e.preventDefault();
      apply(pressTab(st, target, opts, Date.now()));
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (!opts.stopOnError) setSt(backspace(st));
    } else if (e.key === "Escape") {
      e.preventDefault();
      restart();
    }
  };

  const notes = snippet.lineNotes;
  const meta = langMeta(snippet.language);
  const helperOn = resolveHelpers(snippet.language, languages[snippet.language]?.helpers);
  const accent = s.accuracy >= 95 ? 3 : s.accuracy >= 85 ? 2 : 1;
  const comboMilestone = st.combo >= 50 ? 50 : st.combo >= 25 ? 25 : st.combo >= 10 ? 10 : 0;

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link href="/" aria-label="กลับไปคลังโค้ด" className="grid h-11 w-11 place-items-center rounded-[10px] border border-line bg-panel text-ink">
          <IconBack />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="m-0 truncate text-[26px] font-bold leading-tight">{snippet.title}</h1>
          <div className="flex items-center gap-2 text-sm text-mute">
            <LangDot lang={snippet.language} size={8} />
            <Link href={`/languages/${snippet.language}`} className="text-mute hover:text-ink">
              {meta.label}
            </Link>
            · ความจำ {snippet.mastery}%
            {snippet.bestWpm > 0 && <> · ดีสุด {snippet.bestWpm} WPM</>}
          </div>
        </div>
        <button
          onClick={() => repo?.updateSnippet(snippet.id, { favorite: !snippet.favorite })}
          aria-pressed={snippet.favorite}
          aria-label={snippet.favorite ? "เอาออกจากรายการโปรด" : "ปักหมุดเป็นรายการโปรด"}
          className={`grid h-11 w-11 place-items-center rounded-[10px] border border-line bg-panel ${snippet.favorite ? "text-[#f5c518]" : "text-mute"}`}
        >
          <IconStar filled={snippet.favorite} />
        </button>
        <Link
          href={`/snippets/${snippet.id}/edit`}
          className="flex h-11 items-center gap-1.5 rounded-[10px] border border-line bg-panel px-3 text-sm text-ink no-underline"
        >
          <IconEdit size={16} /> แก้ไข
        </Link>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: "WPM", v: String(s.wpm), c: "text-acc" },
          { k: "ความแม่นยำ", v: `${s.accuracy}%`, c: "" },
          { k: "เวลา", v: fmtTime(s.seconds), c: "" },
          { k: "คอมโบ", v: `x${st.combo}`, c: "text-acc2" },
        ].map((x) => (
          <div key={x.k} className="relative rounded-[12px] border border-line bg-panel px-4 py-3">
            <div className="text-[13px] text-mute">{x.k}</div>
            <div className={`font-mono text-[26px] font-semibold ${x.c}`}>{x.v}</div>
            {x.k === "คอมโบ" && (
              <AnimatePresence>
                {comboMilestone > 0 && (
                  <motion.span
                    key={comboMilestone}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute right-3 top-3 rounded-full bg-acc2 px-2 py-0.5 text-xs font-semibold text-white"
                  >
                    {comboMilestone}+
                  </motion.span>
                )}
              </AnimatePresence>
            )}
          </div>
        ))}
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-chip">
        <div
          className="h-full bg-gradient-to-r from-acc to-acc2 transition-[width] duration-200"
          style={{ width: `${Math.round(s.progress * 100)}%` }}
        />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div
          className={`relative min-w-0 flex-[999_1_560px] overflow-hidden rounded-[14px] border bg-panel transition ${
            focused ? "border-acc shadow-[0_0_0_4px_color-mix(in_srgb,var(--acc)_18%,transparent)]" : "border-line"
          }`}
        >
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-[13px] text-mute">
            <span className="h-2.5 w-2.5 rounded-full bg-[#f0506e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f5c518]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3ee6a8]" />
            <span className="ml-2 truncate">
              {st.startedAt ? "Enter เว้นย่อหน้าให้ · Tab เติมคำหรือข้ามช่องว่าง · Esc เริ่มใหม่" : "คลิกที่โค้ดแล้วเริ่มพิมพ์ได้เลย"}
            </span>
            <button onClick={restart} className="relative z-[2] ml-auto h-8 shrink-0 rounded-lg border border-line px-3 text-ink">
              เริ่มใหม่
            </button>
          </div>
          <div className="relative max-h-[60vh] overflow-auto py-4 font-mono text-[15px] leading-[1.9] sm:text-base">
            {lines.map((l, i) => {
              const end = l.start + l.text.length + (l.hasNewline ? 1 : 0);
              const typedPart = st.typed.slice(l.start, end);
              const cursor = !done && pos >= l.start && pos < end + (l.hasNewline ? 0 : 1) ? pos - l.start : -1;
              return (
                <div key={i} ref={i === lineIdx ? curLineRef : undefined}>
                  <Line
                    text={l.text}
                    num={l.num}
                    typed={typedPart}
                    cursor={cursor}
                    hasNewline={l.hasNewline}
                    current={i === lineIdx && !done}
                    shake={shake && cursor >= 0}
                  />
                </div>
              );
            })}
            <textarea
              ref={taRef}
              aria-label="พิมพ์โค้ดตามที่นี่"
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              onInput={onInput}
              onKeyDown={onKeyDown}
              onCompositionStart={() => (composing.current = true)}
              onCompositionEnd={(e) => {
                composing.current = false;
                onInput(e as unknown as React.FormEvent<HTMLTextAreaElement>);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="absolute inset-0 h-full w-full cursor-text resize-none border-0 opacity-0"
            />
          </div>
          <div className="flex min-h-12 flex-wrap items-center gap-2.5 border-t border-line px-4 py-2 text-[13px] text-mute">
            {sug ? (
              <motion.span
                key={sug.typedPart + sug.rest}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2.5 rounded-lg border border-acc2 bg-chip py-1 pl-1 pr-2"
              >
                <kbd className="rounded-md bg-acc2 px-2 py-0.5 font-mono text-xs text-white">Tab</kbd>
                <span className="font-mono text-sm text-ink">
                  <span className="text-acc">{sug.typedPart}</span>
                  {sug.rest}
                </span>
              </motion.span>
            ) : (
              <span>
                {opts.helpers
                  ? "พิมพ์ 2 ตัวอักษรแรกของคำ แล้วกด Tab เพื่อเติมคำ"
                  : "ปิดตัวช่วยอยู่: ฝึกจำแบบไม่มีตัวช่วย"}
              </span>
            )}
            <div className="ml-auto flex flex-wrap items-center gap-4">
              <label className="relative z-[2] flex items-center gap-2 text-ink">
                <Switch
                  on={settings.stopOnError}
                  onChange={(v) => {
                    void repo?.saveSettings({ stopOnError: v });
                    focus();
                  }}
                  label="หยุดเมื่อพิมพ์ผิด"
                />
                หยุดเมื่อพิมพ์ผิด
              </label>
              <label className="relative z-[2] flex items-center gap-2 text-ink">
                <Switch
                  on={settings.practiceHelpers}
                  onChange={(v) => {
                    void repo?.saveSettings({ practiceHelpers: v });
                    focus();
                  }}
                  label="ตัวช่วยพิมพ์"
                />
                ตัวช่วยพิมพ์
              </label>
            </div>
          </div>

          <AnimatePresence>
            {done && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-modal="true"
                aria-label="ผลการฝึก"
                className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-[2px]"
              >
                {Array.from({ length: 28 }, (_, i) => (
                  <span
                    key={i}
                    className="conf"
                    style={{
                      left: `${(i * 37) % 100}%`,
                      background: CONFETTI[i % CONFETTI.length],
                      animationDelay: `${((i % 9) * 0.07).toFixed(2)}s`,
                    }}
                  />
                ))}
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: [0.85, 1.04, 1], opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="w-[min(420px,90%)] rounded-[18px] border border-acc bg-panel p-7 text-center shadow-[0_20px_60px_-20px_var(--acc)]"
                >
                  <div className="text-[30px] tracking-[6px] text-[#f5c518]" aria-label={`${accent} ดาว`}>
                    {"★".repeat(accent)}
                    {"☆".repeat(3 - accent)}
                  </div>
                  <div className="mb-4 mt-1 text-[22px] font-bold">
                    {accent === 3 ? "ยอดเยี่ยม จำได้แม่นมาก" : accent === 2 ? "ดีมาก อีกนิดเดียว" : "จบรอบแล้ว ลองอีกครั้งนะ"}
                  </div>
                  <div className="mb-4 grid grid-cols-3 gap-2 font-mono">
                    <div>
                      <div className="text-[26px] font-semibold text-acc">{s.wpm}</div>
                      <div className="text-xs text-mute">WPM</div>
                    </div>
                    <div>
                      <div className="text-[26px] font-semibold">{s.accuracy}%</div>
                      <div className="text-xs text-mute">แม่นยำ</div>
                    </div>
                    <div>
                      <div className="text-[26px] font-semibold">{fmtTime(s.seconds)}</div>
                      <div className="text-xs text-mute">เวลา</div>
                    </div>
                  </div>
                  {result && (
                    <p className="mb-5 text-sm text-mute">
                      ระดับความจำ {result.before}% → <span className="font-semibold text-acc">{result.after}%</span>
                    </p>
                  )}
                  <div className="flex gap-2.5">
                    <button onClick={restart} className="h-[46px] flex-1 rounded-[10px] border border-line bg-panel text-ink">
                      ฝึกซ้ำ
                    </button>
                    <Link
                      href="/"
                      className="grid h-[46px] flex-1 place-items-center rounded-[10px] bg-acc font-semibold text-onacc no-underline"
                    >
                      เลือกโค้ดอื่น
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-3">
          <div className="rounded-[14px] border border-line bg-panel p-4">
            <div className="mb-1.5 flex items-center gap-2 font-semibold">
              <IconNote className="text-acc2" />
              โน้ตอธิบาย
            </div>
            {snippet.noteMd ? <Markdown>{snippet.noteMd}</Markdown> : <p className="text-sm text-mute">ยังไม่มีโน้ต</p>}
          </div>
          {notes.map((n, i) => {
            const on = !done && lineIdx >= n.fromLine && lineIdx <= n.toLine;
            return (
              <motion.div
                key={i}
                animate={{ x: on ? -4 : 0 }}
                className={`rounded-[12px] border px-3.5 py-3 transition-colors ${on ? "border-acc bg-chip" : "border-line bg-panel"}`}
              >
                <div className="mb-0.5 font-mono text-xs text-acc2">{rangeLabel(n)}</div>
                <div className="text-sm">{n.text}</div>
              </motion.div>
            );
          })}
          <div className="rounded-[12px] border border-line bg-panel px-3.5 py-3">
            <div className="mb-1.5 text-[13px] font-semibold">ตัวช่วยพิมพ์ของ {meta.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES[snippet.language].helpers.map((h) => (
                <span
                  key={h}
                  className={`rounded-full bg-chip px-2.5 py-0.5 text-xs ${helperOn[h] ? "text-acc" : "text-mute line-through"}`}
                >
                  {HELPER_INFO[h].name}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-mute">
              ตัวช่วยเหล่านี้ใช้ในตัวแก้ไขโค้ด ตอนฝึกใช้แค่ Tab เติมคำและเยื้องอัตโนมัติ
            </p>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
