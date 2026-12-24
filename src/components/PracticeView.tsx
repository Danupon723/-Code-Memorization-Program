"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HELPER_INFO, LANGUAGES, langMeta } from "@/lib/languages";
import { resolveHelpers } from "@/lib/helpers";
import { rangeLabel } from "@/lib/notes";
import { nextMastery, normalizeCode } from "@/lib/typing";
import { commonPrefix, normalizeTyped, type PracticeEdit } from "@/lib/editor/practice";
import { playKey } from "@/lib/sound";
import type { Snippet } from "@/lib/types";
import { useData } from "./DataProvider";
import { KeyboardGuide, NextKeyHint } from "./lessons/KeyboardGuide";
import { Markdown } from "./Markdown";
import { IconBack, IconEdit, IconNote, IconStar } from "./icons";
import { LangDot, Switch } from "./ui";
import type { PracticeChange } from "./PracticeEditor";

const PracticeEditor = dynamic(() => import("./PracticeEditor").then((m) => m.PracticeEditor), {
  ssr: false,
  loading: () => <div className="h-[420px]" />,
});

const CONFETTI = ["#f4d547", "#b5d99c", "#eaa57d", "#9cc4ee", "#d8b4ea"];

function fmtTime(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

interface Run {
  doc: string;
  head: number;
  line: number;
  keystrokes: number;
  errors: number;
  combo: number;
  lastKey: string;
  lastWrong: boolean;
  startedAt: number | null;
  finishedAt: number | null;
}

const freshRun = (): Run => ({
  doc: "",
  head: 0,
  line: 0,
  keystrokes: 0,
  errors: 0,
  combo: 0,
  lastKey: "",
  lastWrong: false,
  startedAt: null,
  finishedAt: null,
});

function runStats(r: Run, target: string, now: number) {
  const end = r.finishedAt ?? now;
  const ms = r.startedAt ? Math.max(end - r.startedAt, 1000) : 0;
  const correct = r.finishedAt ? target.length : commonPrefix(r.doc, target);
  return {
    wpm: ms ? Math.round(correct / 5 / (ms / 60000)) : 0,
    accuracy: r.keystrokes ? Math.max(0, Math.round(((r.keystrokes - r.errors) / r.keystrokes) * 100)) : 100,
    seconds: r.startedAt ? Math.round((end - r.startedAt) / 1000) : 0,
    progress: target.length ? correct / target.length : 0,
  };
}

export function PracticeView({ snippet }: { snippet: Snippet }) {
  const { repo, settings, languages } = useData();
  const target = useMemo(() => normalizeCode(snippet.code), [snippet.code]);

  const [run, setRun] = useState<Run>(freshRun);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);
  const savedFor = useRef<number | null>(null);

  const lineIdx = run.line;
  const done = run.finishedAt !== null;
  const s = runStats(run, target, now);

  // tick the clock while practising
  useEffect(() => {
    if (!run.startedAt || done) return;
    const iv = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(iv);
  }, [run.startedAt, done]);

  // save the session once per finish
  useEffect(() => {
    if (!done || !repo || savedFor.current === run.finishedAt) return;
    savedFor.current = run.finishedAt;
    const fin = runStats(run, target, run.finishedAt!);
    const mastery = nextMastery(snippet.mastery, snippet.practiceCount, fin.wpm, fin.accuracy);
    setResult({ before: snippet.mastery, after: mastery });
    void repo.addSession({
      snippetId: snippet.id,
      language: snippet.language,
      mode: "ghost",
      wpm: fin.wpm,
      accuracy: fin.accuracy,
      errors: run.errors,
      durationSec: fin.seconds,
      finishedAt: run.finishedAt!,
    });
    void repo.updateSnippet(snippet.id, {
      mastery,
      bestWpm: Math.max(snippet.bestWpm, fin.wpm),
      bestAccuracy: Math.max(snippet.bestAccuracy, fin.accuracy),
      practiceCount: snippet.practiceCount + 1,
      lastPracticedAt: run.finishedAt!,
    });
  }, [done, repo, run, target, snippet]);

  const restart = useCallback(() => {
    setRun(freshRun());
    setResult(null);
    setNow(Date.now());
    setAttempt((a) => a + 1);
  }, []);

  // read through a ref: a new onEdit would rebuild the editor's extensions
  const sound = useRef({ on: false, combo: 0 });
  useEffect(() => {
    sound.current = { on: settings.typingSound, combo: run.combo };
  }, [settings.typingSound, run.combo]);

  const onEdit = useCallback((info: PracticeEdit) => {
    const t = Date.now();
    if (sound.current.on) playKey(!info.error, sound.current.combo);
    setNow(t);
    setRun((r) =>
      r.finishedAt
        ? r
        : {
            ...r,
            startedAt: r.startedAt ?? t,
            keystrokes: r.keystrokes + (info.keystroke ? 1 : 0),
            errors: r.errors + (info.error ? 1 : 0),
            combo: info.error ? 0 : r.combo + 1,
            lastKey: info.key,
            lastWrong: info.error,
          },
    );
  }, []);

  const finalTarget = useMemo(() => normalizeTyped(target), [target]);
  const onChange = useCallback(
    (c: PracticeChange) => {
      setRun((r) => {
        if (r.finishedAt) return r;
        const finished = normalizeTyped(c.doc) === finalTarget;
        return { ...r, doc: c.doc, head: c.head, line: c.line, finishedAt: finished ? Date.now() : null };
      });
    },
    [finalTarget],
  );

  // Esc restarts (unless the autocomplete popup is open: CodeMirror handles that one)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".cm-tooltip-autocomplete")) restart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restart]);

  const notes = snippet.lineNotes;
  const meta = langMeta(snippet.language);
  const helperOn = resolveHelpers(snippet.language, languages[snippet.language]?.helpers);
  const want = target[Math.min(run.head, commonPrefix(run.doc, target))] ?? "";
  const comboMilestone = run.combo >= 50 ? 50 : run.combo >= 25 ? 25 : run.combo >= 10 ? 10 : 0;

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link href="/library" aria-label="กลับไปคลังโค้ด" className="grid h-11 w-11 place-items-center rounded-[2px] border border-line bg-panel text-ink">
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
          className={`grid h-11 w-11 place-items-center rounded-[2px] border border-line bg-panel ${snippet.favorite ? "text-accent" : "text-mute"}`}
        >
          <IconStar filled={snippet.favorite} />
        </button>
        <Link
          href={`/snippets/${snippet.id}/edit`}
          className="flex h-11 items-center gap-1.5 rounded-[2px] border border-line bg-panel px-3 text-sm text-ink no-underline"
        >
          <IconEdit size={16} /> แก้ไข
        </Link>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: "WPM", v: String(s.wpm), c: "text-accent" },
          { k: "ความแม่นยำ", v: `${s.accuracy}%`, c: "" },
          { k: "เวลา", v: fmtTime(s.seconds), c: "" },
          { k: "คอมโบ", v: `x${run.combo}`, c: "text-accent" },
        ].map((x) => (
          <div key={x.k} className="relative rounded-[6px] border border-line bg-panel px-4 py-3">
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
                    className="absolute right-3 top-3 rounded-[2px] bg-acc px-2 py-0.5 text-xs font-semibold text-onacc"
                  >
                    {comboMilestone}+
                  </motion.span>
                )}
              </AnimatePresence>
            )}
          </div>
        ))}
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-[2px] bg-line">
        <div
          className="h-full bg-acc transition-[width] duration-200"
          style={{ width: `${Math.round(s.progress * 100)}%` }}
        />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="min-w-0 flex-[999_1_560px]">
          <div
            className={`relative overflow-hidden rounded-[6px] border bg-panel transition ${
              focused ? "border-ink outline-[3px] outline-acc" : "border-line"
            }`}
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-[13px] text-mute">
              <span className="truncate">
                {settings.practiceHelpers
                  ? "พิมพ์ทับโค้ดเงาได้เลย · มีคำแนะนำขึ้นให้ กด Enter/Tab เพื่อเลือก · Esc เริ่มใหม่"
                  : "พิมพ์ทับโค้ดเงา · ปิดตัวช่วยอยู่ · Esc เริ่มใหม่"}
              </span>
              <button onClick={restart} className="relative z-[2] ml-auto h-8 shrink-0 rounded-[2px] border border-line px-3 text-ink">
                เริ่มใหม่
              </button>
            </div>
            <div className="bg-code py-2 font-mono">
              <PracticeEditor
                key={`${attempt}-${settings.stopOnError}-${settings.practiceHelpers}`}
                target={target}
                lang={snippet.language}
                helperSettings={languages[snippet.language]?.helpers}
                stopOnError={settings.stopOnError}
                helpers={settings.practiceHelpers}
                onEdit={onEdit}
                onChange={onChange}
                onFocusChange={setFocused}
              />
            </div>
            <div className="flex min-h-12 flex-wrap items-center gap-2.5 border-t border-line px-4 py-2 text-[13px] text-mute">
              <span>
                {settings.practiceHelpers
                  ? "ตัวช่วยเหมือน VS Code: เติมคำอัตโนมัติ ปิดวงเล็บ/แท็กให้ Emmet และ Ctrl+/ คอมเมนต์ ตัวช่วยที่ตรงกับโค้ดเงานับว่าถูก"
                  : "ปิดตัวช่วยอยู่: ฝึกจำแบบพิมพ์เองทุกตัว"}
              </span>
              <div className="ml-auto flex flex-wrap items-center gap-4">
                <label className="relative z-[2] flex items-center gap-2 text-ink">
                  <Switch
                    on={settings.stopOnError}
                    onChange={(v) => {
                      void repo?.saveSettings({ stopOnError: v });
                      restart();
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
                      restart();
                    }}
                    label="ตัวช่วยพิมพ์"
                  />
                  ตัวช่วยพิมพ์
                </label>
                <label className="relative z-[2] flex items-center gap-2 text-ink max-[760px]:hidden">
                  <Switch on={settings.showKeyboard} onChange={(v) => void repo?.saveSettings({ showKeyboard: v })} label="แป้นบนจอ" />
                  แป้นบนจอ
                </label>
                <label className="relative z-[2] flex items-center gap-2 text-ink">
                  <Switch on={settings.typingSound} onChange={(v) => void repo?.saveSettings({ typingSound: v })} label="เสียงพิมพ์" />
                  เสียงพิมพ์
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
                    className="w-[min(420px,90%)] rounded-[6px] border border-ink bg-panel p-7 text-center"
                  >
                    <div
                      className={`ty-stamp mb-6 mt-1 inline-block rounded-[6px] border-[3px] px-[18px] py-1 text-[26px] font-bold ${
                        s.accuracy >= 95 ? "border-ok text-ok" : "border-accent text-accent"
                      }`}
                    >
                      {s.accuracy >= 95 ? "แม่นมาก" : s.accuracy >= 85 ? "ดีมาก อีกนิดเดียว" : "จบรอบแล้ว"}
                    </div>
                    <div className="mb-4 grid grid-cols-3 gap-2 font-mono">
                      <div>
                        <div className="text-[26px] font-semibold text-accent">{s.wpm}</div>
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
                        ระดับความจำ {result.before}% → <span className="font-semibold text-accent">{result.after}%</span>
                      </p>
                    )}
                    <div className="flex gap-2.5">
                      <button onClick={restart} className="h-[46px] flex-1 rounded-[2px] border border-line bg-panel text-ink">
                        ฝึกซ้ำ
                      </button>
                      <Link
                        href="/library"
                        className="grid h-[46px] flex-1 place-items-center rounded-[2px] border border-ink bg-acc font-semibold text-onacc no-underline"
                      >
                        เลือกโค้ดอื่น
                      </Link>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {settings.showKeyboard && !done && (
            <div className="mt-5 text-[15px] max-[760px]:hidden">
              <NextKeyHint want={want} />
              <KeyboardGuide want={want} lastKey={run.lastKey} wrong={run.lastWrong} presses={run.keystrokes} />
            </div>
          )}
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-3">
          <div className="rounded-[6px] border border-line bg-panel p-4">
            <div className="mb-1.5 flex items-center gap-2 font-semibold">
              <IconNote className="text-accent" />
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
                className={`rounded-[6px] border px-3.5 py-3 transition-colors ${on ? "border-ink bg-chip" : "border-line bg-panel"}`}
              >
                <div className="mb-0.5 font-mono text-xs text-accent">{rangeLabel(n)}</div>
                <div className="text-sm">{n.text}</div>
              </motion.div>
            );
          })}
          <div className="rounded-[6px] border border-line bg-panel px-3.5 py-3">
            <div className="mb-1.5 text-[13px] font-semibold">ตัวช่วยพิมพ์ของ {meta.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES[snippet.language].helpers.map((h) => (
                <span
                  key={h}
                  className={`rounded-[2px] bg-chip px-2.5 py-0.5 text-xs ${helperOn[h] ? "text-accent" : "text-mute line-through"}`}
                >
                  {HELPER_INFO[h].name}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-mute">
              ตัวช่วยเหล่านี้ทำงานตอนฝึกด้วย ปิด/เปิดได้ที่หน้าภาษา
            </p>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
