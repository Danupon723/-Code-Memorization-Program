"use client";

import Link from "next/link";
import { LESSON_LANG_IDS, LESSON_LANGS, LESSONS, WARMUP_ID } from "@/lib/lessons/content";
import { useData } from "../DataProvider";
import { LangBadge, LevelMarks } from "./LevelMarks";
import { ThaiLayoutWarning, TypingCode } from "./TypingCode";
import { useRun } from "./useRun";

const FILLED_AT = '<v-btn color="primary">'.length;

const SHOWN = 4;

/** A few lessons starting at the first one not finished, so the list stays short. */
function upNext(ids: string[], passed: Record<string, number>): string[] {
  const first = ids.findIndex((id) => (passed[id] ?? 0) < 3);
  const start = Math.min(first < 0 ? 0 : first, ids.length - SHOWN);
  return ids.slice(start, start + SHOWN);
}

/** The button the warm-up line describes, taking shape as it is typed. */
function WarmupButton({ col, finished }: { col: number; finished: boolean }) {
  if (col < "<v-btn".length && !finished) return null;
  const filled = finished || col >= FILLED_AT;
  return (
    <button
      type="button"
      aria-label="ตัวอย่างปุ่ม Save"
      className="ty-drop h-9 min-w-24 rounded-[4px] border border-dashed px-4 text-sm font-medium tracking-wider text-white transition-colors duration-300"
      style={filled ? { background: "#1867C0", borderColor: "#1867C0" } : { borderColor: "var(--mute)" }}
    >
      {finished ? "Save" : "Save".slice(0, Math.max(0, col - FILLED_AT))}
    </button>
  );
}

export function HomeView() {
  const { settings } = useData();
  const { run, inputRef, type, help, restart } = useRun(WARMUP_ID, { sound: settings.typingSound });
  const finished = run.finishedAt !== null;

  return (
    <div className="pt-6 sm:pt-9">
      <section className="flex flex-wrap items-center gap-x-14 gap-y-10">
        <div className="min-w-0 flex-[1_1_340px]">
          <h1 className="m-0 text-4xl font-bold leading-[1.3] tracking-[-0.02em] text-balance sm:text-5xl sm:leading-[1.3]">
            พิมพ์ตามจนมือจำโค้ดได้
          </h1>
          <p className="mb-7 mt-4 max-w-[36ch] text-lg leading-[1.7]">พิมพ์ทับโค้ดเงาทีละบรรทัด แล้วดูผลลัพธ์ประกอบขึ้นตามที่คุณพิมพ์</p>
          <Link
            href="/learn/javascript/js1"
            className="inline-flex h-[52px] items-center rounded-[2px] border border-ink bg-acc px-6 text-[17px] font-semibold text-onacc no-underline"
          >
            เริ่มบทแรก
          </Link>
        </div>
        <div className="min-w-0 flex-[1.3_1_460px] overflow-hidden rounded-[6px] border border-ink bg-panel focus-within:outline-[3px] focus-within:outline-acc max-sm:flex-[1_1_100%]">
          <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-line bg-chip px-4 py-2 text-[15px] font-semibold">
            {finished ? (
              <>
                ปุ่มแรกของคุณเสร็จแล้ว
                <button onClick={() => restart()} className="h-9 rounded-[2px] border border-line bg-panel px-3 text-sm font-medium hover:border-ink">
                  พิมพ์อีกรอบ
                </button>
              </>
            ) : (
              "คลิกที่โค้ด แล้วลองพิมพ์เลย"
            )}
          </div>
          <TypingCode run={run} inputRef={inputRef} onType={type} onHelp={help} />
          <div className="grid min-h-[132px] place-items-center gap-2 p-4 text-center text-sm text-mute">
            <WarmupButton col={run.col} finished={finished} />
            {!finished &&
              (run.thai ? (
                <ThaiLayoutWarning />
              ) : (
                <span>
                  ปุ่มจริงจะโผล่ตรงนี้{" "}
                  <span className="max-sm:hidden">
                    กด <kbd className="rounded-[2px] border border-line px-1.5 font-mono">Tab</kbd> ถ้าอยากให้ช่วยเติมคำ
                  </span>
                </span>
              ))}
          </div>
        </div>
      </section>

      <p className="mb-5 mt-16 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-mute">
        <LevelMarks passed={3} />
        ครบสามช่องเมื่อเขียนบทนั้นจากความจำได้
      </p>
      <section aria-label="เลือกหมวดภาษา" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-8 gap-y-10">
        {LESSON_LANG_IDS.map((lang) => {
          const l = LESSON_LANGS[lang];
          return (
            <div key={lang} className="flex flex-col border-t-2 border-ink pt-3.5">
              <div className="flex items-center gap-2.5">
                <LangBadge>{l.badge}</LangBadge>
                <h2 className="m-0 text-2xl font-semibold">{l.name}</h2>
              </div>
              <p className="mb-2.5 mt-1 text-[15px] text-mute">{l.blurb}</p>
              {upNext(l.lessons, settings.lessons).map((id) => (
                <Link
                  key={id}
                  href={`/learn/${lang}/${id}`}
                  className="-mx-2 flex min-h-[52px] items-center gap-3 border-b border-line px-2 py-1.5 no-underline hover:bg-chip"
                >
                  <span className="min-w-0 flex-1">{LESSONS[id].title}</span>
                  <LevelMarks passed={settings.lessons[id] ?? 0} />
                </Link>
              ))}
              <Link
                href={`/learn/${lang}`}
                className="mt-4 inline-flex h-11 items-center self-start rounded-[2px] border border-line bg-panel px-4 text-[15px] font-medium no-underline hover:border-ink"
              >
                ดูครบ {l.lessons.length} บท
              </Link>
            </div>
          );
        })}
      </section>
    </div>
  );
}
