"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { LANGUAGES, type LangMeta } from "@/lib/languages";
import { langStats } from "@/lib/langStats";
import type { LanguageDoc, Snippet } from "@/lib/types";
import { useData } from "./DataProvider";
import { LangDot, ProgressBar } from "./ui";

function Card({ l, i, snippets, doc }: { l: LangMeta; i: number; snippets: Snippet[]; doc: LanguageDoc | undefined }) {
    const st = langStats(l.id, snippets, doc);
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }}>
        <Link
          href={`/languages/${l.id}`}
          className="flex h-full flex-col gap-2 rounded-[14px] border border-line bg-panel p-4 text-ink no-underline transition hover:-translate-y-1 hover:border-acc"
        >
          <div className="flex items-center gap-2">
            <LangDot lang={l.id} />
            <span className="font-semibold">{l.label}</span>
            <span className="ml-auto rounded-full bg-chip px-2 py-0.5 text-xs text-mute">
              {l.kind === "framework" ? "เฟรมเวิร์ก" : "ภาษา"}
            </span>
          </div>
          <p className="m-0 text-sm text-mute">{l.blurb}</p>
          <div className="mt-auto flex justify-between pt-2 text-xs text-mute">
            <span>{st.count} โค้ด · ความจำ {st.mastery}%</span>
            <span>
              เข้าใจ {st.doneCount}/{st.concepts.length}
            </span>
          </div>
          <ProgressBar value={st.conceptPct} delay={i * 40} />
        </Link>
      </motion.div>
    );
  }

export function LanguagesView() {
  const { snippets, languages } = useData();
  const all = Object.values(LANGUAGES).filter((l) => l.id !== "text");
  const used = new Set<string>([...snippets.map((s) => s.language), ...Object.keys(languages)]);
  const mine = all.filter((l) => used.has(l.id));
  const rest = all.filter((l) => !used.has(l.id));

  return (
    <section>
      <h1 className="mb-1 text-[32px] font-bold leading-tight tracking-tight">สรุปความเข้าใจของแต่ละภาษา</h1>
      <p className="mb-6 text-mute">ดูว่าเข้าใจภาษาไหนไปแค่ไหน ติ๊กแนวคิดที่เข้าใจแล้ว และเขียนสรุปด้วยคำของตัวเอง</p>
      {mine.length > 0 && (
        <>
          <h2 className="mb-3 text-lg font-semibold">ภาษาที่กำลังเรียน</h2>
          <div className="mb-8 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
            {mine.map((l, i) => (
              <Card key={l.id} l={l} i={i} snippets={snippets} doc={languages[l.id]} />
            ))}
          </div>
        </>
      )}
      <h2 className="mb-3 text-lg font-semibold">ภาษาและเฟรมเวิร์กอื่น</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {rest.map((l, i) => (
          <Card key={l.id} l={l} i={i} snippets={snippets} doc={languages[l.id]} />
        ))}
      </div>
    </section>
  );
}
