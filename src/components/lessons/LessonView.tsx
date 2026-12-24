"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, type ReactNode } from "react";
import { DICT, LESSON_LANGS, LESSONS, LEVELS, type Level } from "@/lib/lessons/content";
import { accuracy, currentWord, isHidden, isLineDone, secondsSpent, topMissed, wantedChar, type Run } from "@/lib/lessons/engine";
import { countsAsPassed, earnedLevel, nextStep } from "@/lib/lessons/progress";
import { parseLesson } from "@/lib/lessons/tokens";
import { useData } from "../DataProvider";
import { KeyboardGuide, NextKeyHint } from "./KeyboardGuide";
import { LessonPreview } from "./LessonPreview";
import { ThaiLayoutWarning, TypingCode } from "./TypingCode";
import { useClock, useRun } from "./useRun";

const BTN = "inline-flex min-h-11 items-center justify-center rounded-[2px] border px-4 py-1.5 text-[15px] no-underline";
const PRIMARY = `${BTN} border-ink bg-acc font-semibold text-onacc`;
const PLAIN = `${BTN} border-line bg-panel font-medium text-ink hover:border-ink`;
const SMALL = "h-9 rounded-[2px] border border-line bg-panel px-3 text-sm font-medium hover:border-ink";
const CODE = "rounded-[3px] bg-[var(--inline-bg)] px-1.5 py-0.5 font-mono text-sm text-[var(--inline-text)]";

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

function Stat({ label, children, bump }: { label: string; children: ReactNode; bump?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 text-mute">
      {label}
      <strong className={`inline-block font-mono text-lg font-semibold text-ink ${bump ? "ty-bump" : ""}`}>{children}</strong>
    </span>
  );
}

function LineHelp({ run }: { run: Run }) {
  const word = currentWord(run);
  return (
    <div aria-live="polite" className="flex min-h-[76px] flex-col justify-center border-t border-codeline px-4 py-3 text-[15px]">
      {run.thai ? (
        <ThaiLayoutWarning />
      ) : (
        <>
          <span>{LESSONS[run.id].notes[run.line]}</span>
          {word?.key && (
            <span className="text-mute">
              <code className={CODE}>{isHidden(run, run.line, word) ? "คำใบ้" : word.text}</code> {DICT[word.text]}
            </span>
          )}
          {run.level > 0 && run.missesHere >= 2 && <span className="font-medium text-accent">เฉลยคำนี้ให้ดูแล้ว พิมพ์ตามได้เลย</span>}
        </>
      )}
    </div>
  );
}

function Result({ run, onLevel, onRestart }: { run: Run; onLevel: (l: Level) => void; onRestart: () => void }) {
  const lang = LESSONS[run.id].lang;
  const passed = countsAsPassed(run);
  const next = nextStep(run.id, run.level);
  const missed = topMissed(run);
  return (
    <section aria-label="ผลการฝึก" className="mt-5 rounded-[6px] border border-ink bg-panel p-6">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className={`ty-stamp rounded-[6px] border-[3px] px-[18px] py-1 text-[28px] font-bold ${passed ? "border-ok text-ok" : "border-accent text-accent"}`}>
          {passed ? LEVELS[run.level].stamp : "เกือบแล้ว"}
        </div>
        <div className="flex-[1_1_240px]">
          <h2 className="m-0 text-xl font-semibold">จบระดับ {LEVELS[run.level].name}</h2>
          <div className="flex flex-wrap gap-x-5 text-[15px]">
            <Stat label="แม่น">{accuracy(run)}%</Stat>
            <Stat label="เวลา">{clock(secondsSpent(run, 0))}</Stat>
            <Stat label="คอมโบสูงสุด">{run.bestCombo}</Stat>
            {run.helped > 0 && <Stat label="ให้ช่วยเติม">{run.helped}</Stat>}
          </div>
        </div>
      </div>
      {!passed && <p className="mb-0 mt-3.5 text-[15px]">รอบนี้ใช้ตัวช่วยเติมคำ ลองอีกรอบโดยไม่ใช้ เพื่อเก็บช่องที่สาม</p>}
      {missed.length > 0 ? (
        <div className="mt-[18px]">
          <h3 className="mb-1.5 mt-0 text-[15px] font-semibold">คำที่พลาด</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {missed.map(([word, times]) => (
              <span key={word}>
                <code className={CODE}>{word}</code> {times} ครั้ง
              </span>
            ))}
          </div>
        </div>
      ) : (
        run.misses === 0 && <p className="mb-0 mt-3.5 text-[15px]">ไม่พลาดเลยสักตัว</p>
      )}
      <div className="mt-5 flex flex-wrap gap-2.5">
        {!passed ? (
          <button onClick={onRestart} className={PRIMARY}>
            ลองอีกรอบ
          </button>
        ) : next.kind === "level" ? (
          <button onClick={() => onLevel(next.level)} className={PRIMARY}>
            ไประดับ {LEVELS[next.level].name}
          </button>
        ) : (
          <Link href={next.kind === "lesson" ? `/learn/${lang}/${next.id}` : `/learn/${lang}`} className={PRIMARY}>
            {next.kind === "lesson" ? `บทถัดไป: ${LESSONS[next.id].title}` : "กลับไปหน้าหมวด"}
          </Link>
        )}
        {passed && (
          <button onClick={onRestart} className={PLAIN}>
            พิมพ์อีกรอบ
          </button>
        )}
      </div>
    </section>
  );
}

export function LessonView({ id }: { id: string }) {
  const { repo, settings, settingsLoaded } = useData();
  const lesson = LESSONS[id];
  const lang = LESSON_LANGS[lesson.lang];

  const save = (r: Run) => {
    const before = settings.lessons[id] ?? 0;
    const now = earnedLevel(r, before);
    if (settingsLoaded && now !== before) void repo?.saveSettings({ lessons: { ...settings.lessons, [id]: now } });
    const seconds = Math.max(1, secondsSpent(r, 0));
    void repo?.addSession({
      snippetId: `lesson:${id}`,
      language: lesson.lang,
      mode: LEVELS[r.level].mode,
      wpm: Math.round(r.hits / 5 / (seconds / 60)),
      accuracy: accuracy(r),
      errors: r.misses,
      durationSec: seconds,
      finishedAt: r.finishedAt!,
    });
  };

  const { run, inputRef, focus, type, help, restart } = useRun(id, { sound: settings.typingSound, onFinish: save });
  const finished = run.finishedAt !== null;
  const now = useClock(run.startedAt !== null && !finished);
  const want = wantedChar(run);
  const typable = parseLesson(id).map((l, i) => ({ text: l.text, i })).filter((l) => l.text);
  const doneLines = typable.filter((l) => isLineDone(run, l.i)).length;

  // Open at the next level to pass. Next.js keeps visited pages alive and re-runs
  // effects when they show again, so this also clears a finished round, but keeps one in progress.
  const open = useEffectEvent(() => {
    if (run.startedAt === null || finished) restart(Math.min(settings.lessons[id] ?? 0, 2) as Level);
    else focus();
  });
  useEffect(() => {
    open();
  }, [settingsLoaded]);

  const toggle = (patch: { showKeyboard?: boolean; typingSound?: boolean }) => {
    void repo?.saveSettings(patch);
    focus();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="min-w-0 flex-[1_1_260px]">
          <Link href={`/learn/${lesson.lang}`} className="text-sm text-mute">
            {lang.name}
          </Link>
          <h1 className="m-0 text-[26px] font-semibold leading-[1.4] tracking-[-0.01em]">{lesson.title}</h1>
        </div>
        <div role="group" aria-label="ระดับ" className="flex overflow-hidden rounded-[2px] border border-ink bg-panel max-[760px]:w-full">
          {LEVELS.map((l, i) => (
            <button
              key={l.mode}
              aria-pressed={i === run.level}
              onClick={() => restart(i as Level)}
              className={`min-h-11 px-4 -outline-offset-4 max-[760px]:flex-1 max-[760px]:px-1.5 max-[760px]:text-sm ${
                i === run.level ? "bg-acc font-semibold text-onacc" : "hover:bg-chip"
              } text-[15px]`}
            >
              {l.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-stretch gap-5">
        <section aria-label="พื้นที่พิมพ์" className="flex min-w-0 flex-[999_1_600px] flex-col max-[760px]:flex-[1_1_100%]">
          <div className="overflow-hidden rounded-[6px] border border-ink bg-panel focus-within:outline-[3px] focus-within:outline-acc">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 bg-chip py-2 pl-4 pr-2 text-sm">
              <span className="font-mono">{lang.file}</span>
              <span className="text-mute">
                {doneLines}/{typable.length} บรรทัด
              </span>
              <span className="flex-1" />
              <Stat key={`combo-${Math.floor(run.combo / 10)}`} label="คอมโบ" bump={run.combo >= 10}>
                {run.combo}
              </Stat>
              <Stat label="แม่น">{accuracy(run)}%</Stat>
              <Stat label="เวลา">{clock(secondsSpent(run, now))}</Stat>
              <button onClick={() => restart()} className={SMALL}>
                เริ่มใหม่
              </button>
            </div>
            <div className="h-1.5 bg-line">
              <div className="h-full bg-acc transition-[width] duration-300 ease-out" style={{ width: `${(doneLines / typable.length) * 100}%` }} />
            </div>
            <TypingCode run={run} inputRef={inputRef} onType={type} onHelp={help} />
            {!finished && (
              <>
                <div className="flex items-center justify-between gap-2.5 border-t border-codeline bg-chip px-3 py-2 text-sm min-[761px]:hidden">
                  แตะที่โค้ดเพื่อเริ่มพิมพ์
                  <button
                    onClick={() => {
                      help();
                      focus();
                    }}
                    className={PLAIN}
                  >
                    ช่วยเติมคำ
                  </button>
                </div>
                <LineHelp run={run} />
              </>
            )}
          </div>
          {finished && <Result run={run} onLevel={restart} onRestart={() => restart()} />}
        </section>

        <section aria-label="ผลลัพธ์ของโค้ด" className="flex min-w-0 flex-[1_1_320px] flex-col overflow-hidden rounded-[6px] border border-line bg-panel">
          <h2 className="m-0 border-b border-line bg-chip px-4 py-2.5 text-base font-semibold">ผลลัพธ์</h2>
          <div className="grid min-h-60 flex-1 place-items-center px-5 py-6">
            <LessonPreview run={run} />
          </div>
        </section>
      </div>

      {!finished && (
        <div className="mt-4 max-[760px]:hidden">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
            <NextKeyHint want={want} />
            <span className="flex-1" />
            <span className="text-mute">
              <kbd className="rounded-[2px] border border-line bg-panel px-1.5 py-px font-mono">Tab</kbd> ช่วยเติมคำ
            </span>
            <button aria-pressed={settings.typingSound} onClick={() => toggle({ typingSound: !settings.typingSound })} className={SMALL}>
              {settings.typingSound ? "เสียง: เปิด" : "เสียง: ปิด"}
            </button>
            <button aria-pressed={settings.showKeyboard} onClick={() => toggle({ showKeyboard: !settings.showKeyboard })} className={SMALL}>
              {settings.showKeyboard ? "ซ่อนแป้น" : "แสดงแป้น"}
            </button>
          </div>
          {settings.showKeyboard && <KeyboardGuide want={want} lastKey={run.lastKey} wrong={run.rejected} presses={run.presses} />}
        </div>
      )}
    </div>
  );
}
