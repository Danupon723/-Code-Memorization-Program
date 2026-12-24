"use client";

import Link from "next/link";
import { DICT, LESSON_LANGS, LESSONS, type LessonLangId } from "@/lib/lessons/content";
import { parseLesson } from "@/lib/lessons/tokens";
import { useData } from "../DataProvider";
import { LangBadge, LevelMarks } from "./LevelMarks";

/** First lines of the part that matters, without the Vue file scaffolding. */
function peek(id: string): string {
  return LESSONS[id].code
    .split("\n")
    .filter((l) => l && !/^<\/?(script|template)|^import/.test(l))
    .slice(0, 4)
    .join("\n");
}

function cta(passed: number): string {
  if (passed >= 3) return "ทบทวน";
  return passed ? `ไประดับ ${passed + 1}` : "เริ่มพิมพ์";
}

export function CategoryView({ lang }: { lang: LessonLangId }) {
  const { settings } = useData();
  const l = LESSON_LANGS[lang];
  const words = [...new Set(l.lessons.flatMap((id) => parseLesson(id).flatMap((x) => x.words.filter((w) => w.key).map((w) => w.text))))];

  return (
    <div className="pt-3">
      <div className="flex flex-wrap items-center gap-3.5">
        <LangBadge large>{l.badge}</LangBadge>
        <h1 className="m-0 text-4xl font-bold leading-[1.35] tracking-[-0.01em]">{l.name}</h1>
      </div>
      <p className="mb-8 mt-1.5 text-[17px] text-mute">
        {l.blurb} แต่ละบทมีสามระดับ: พิมพ์ตามเงา เติมคำที่หาย และเขียนจากความจำ
      </p>

      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {l.lessons.map((id, i) => {
          const passed = settings.lessons[id] ?? 0;
          return (
            <li key={id} className="flex flex-wrap overflow-hidden rounded-[6px] border border-line bg-panel">
              <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1 px-5 py-[18px]">
                <h2 className="m-0 text-[19px] font-semibold">
                  {i + 1}. {LESSONS[id].title}
                </h2>
                <p className="m-0 text-[15px] text-mute">{LESSONS[id].desc}</p>
                <div className="mt-auto flex items-center gap-3.5 pt-3.5">
                  <Link
                    href={`/learn/${lang}/${id}`}
                    aria-label={`${cta(passed)}: ${LESSONS[id].title}`}
                    className="inline-flex h-11 items-center rounded-[2px] border border-ink bg-acc px-4 text-[15px] font-semibold text-onacc no-underline"
                  >
                    {cta(passed)}
                  </Link>
                  <LevelMarks passed={passed} />
                </div>
              </div>
              <pre aria-hidden="true" className="m-0 min-h-[134px] min-w-0 flex-[1_1_300px] overflow-hidden bg-code px-5 py-[18px] font-mono text-[13px] leading-[1.8] text-codetext">
                {peek(id)}
              </pre>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="words" className="mt-12 border-t-2 border-ink pt-3">
        <h2 id="words" className="m-0 mb-1.5 text-xl font-semibold">
          คำที่จะจำได้
        </h2>
        <dl className="m-0 grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-x-8">
          {words.map((w) => (
            <div key={w} className="border-b border-line py-2">
              <dt className="font-mono text-sm text-[var(--inline-text)]">{w}</dt>
              <dd className="m-0 text-[15px]">{DICT[w]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
