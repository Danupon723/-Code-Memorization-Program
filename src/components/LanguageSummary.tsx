"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { childFrameworks, HELPER_INFO, LANGUAGES, type LangId } from "@/lib/languages";
import { resolveHelpers } from "@/lib/helpers";
import { langStats } from "@/lib/langStats";
import type { Concept, HelperId } from "@/lib/types";
import { useData } from "./DataProvider";
import { Markdown } from "./Markdown";
import { IconBack, IconCheck, IconX } from "./icons";
import { LangDot, MasteryRing, ProgressBar, Switch } from "./ui";

const CodeEditor = dynamic(() => import("./CodeEditor").then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => <div className="h-[160px] rounded-[12px] border border-line bg-panel" />,
});

export function LanguageSummary({ lang }: { lang: LangId }) {
  const { snippets, languages, repo } = useData();
  const meta = LANGUAGES[lang];
  const doc = languages[lang];
  const st = langStats(lang, snippets, doc);
  const helpers = resolveHelpers(lang, doc?.helpers);
  const base = meta.base ? LANGUAGES[meta.base] : null;
  const children = childFrameworks(lang);

  const [newConcept, setNewConcept] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(doc?.summaryMd ?? "");
  const [play, setPlay] = useState("");

  const saveConcepts = (c: Concept[]) => repo?.saveLanguage(lang, { concepts: c });
  const toggleConcept = (i: number) =>
    saveConcepts(st.concepts.map((c, j) => (j === i ? { ...c, done: !c.done } : c)));
  const removeConcept = (i: number) => saveConcepts(st.concepts.filter((_, j) => j !== i));
  const addConcept = () => {
    const name = newConcept.trim();
    if (!name) return;
    saveConcepts([...st.concepts, { name, done: false }]);
    setNewConcept("");
  };
  const setHelper = (id: HelperId, on: boolean) =>
    repo?.saveLanguage(lang, { helpers: { ...(doc?.helpers ?? {}), [id]: on } });
  const saveSummary = async () => {
    await repo?.saveLanguage(lang, { summaryMd: draft });
    setEditing(false);
  };

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href="/languages" aria-label="กลับไปหน้าสรุปทุกภาษา" className="grid h-11 w-11 place-items-center rounded-[10px] border border-line bg-panel text-ink">
          <IconBack />
        </Link>
        <LangDot lang={lang} size={14} />
        <div className="min-w-0 flex-1">
          <h1 className="m-0 text-[30px] font-bold leading-tight">{meta.label}</h1>
          <p className="m-0 text-sm text-mute">
            {meta.kind === "framework" ? "เฟรมเวิร์ก" : "ภาษา"} · {meta.blurb}
            {base && (
              <>
                {" "}
                · สร้างบน <Link href={`/languages/${base.id}`}>{base.label}</Link>
              </>
            )}
          </p>
        </div>
        {children.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-mute">
            ต่อยอดเป็น
            {children.map((c) => (
              <Link key={c.id} href={`/languages/${c.id}`} className="flex items-center gap-1.5 rounded-full bg-chip px-3 py-1 text-ink no-underline">
                <LangDot lang={c.id} size={8} />
                {c.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* overview */}
      <div className="mb-6 flex flex-wrap items-center gap-6 rounded-[16px] border border-line bg-panel p-5">
        <MasteryRing value={st.mastery} color={meta.color} />
        <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { k: "ความจำเฉลี่ย", v: `${st.mastery}%` },
            { k: "โค้ดในภาษานี้", v: String(st.count) },
            { k: "WPM ดีสุด", v: st.bestWpm ? String(st.bestWpm) : "–" },
            { k: "แนวคิดที่เข้าใจ", v: `${st.doneCount}/${st.concepts.length}` },
          ].map((x) => (
            <div key={x.k}>
              <div className="text-[13px] text-mute">{x.k}</div>
              <div className="font-mono text-[26px] font-semibold">{x.v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* concepts */}
        <div className="rounded-[16px] border border-line bg-panel p-5">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="m-0 text-lg font-semibold">เช็กลิสต์แนวคิดหลัก</h2>
            <span className="text-sm text-mute">{st.conceptPct}%</span>
          </div>
          <div className="mb-4">
            <ProgressBar value={st.conceptPct} />
          </div>
          <ul className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {st.concepts.map((c, i) => (
                <motion.li
                  key={c.name + i}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`group flex items-center gap-3 rounded-[10px] border px-3 py-2 ${c.done ? "border-acc bg-chip" : "border-line"}`}
                >
                  <button
                    role="checkbox"
                    aria-checked={c.done}
                    onClick={() => toggleConcept(i)}
                    className="flex flex-1 items-center gap-3 text-left text-ink"
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${c.done ? "border-acc bg-acc text-onacc" : "border-ghost"}`}
                    >
                      {c.done && <IconCheck size={13} />}
                    </span>
                    <span className={c.done ? "" : "text-ink"}>{c.name}</span>
                  </button>
                  <button
                    onClick={() => removeConcept(i)}
                    aria-label={`ลบหัวข้อ ${c.name}`}
                    className="grid h-8 w-8 place-items-center rounded-md text-mute opacity-60 hover:text-bad group-hover:opacity-100"
                  >
                    <IconX size={14} />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addConcept();
            }}
          >
            <label className="sr-only" htmlFor="new-concept">
              เพิ่มหัวข้อ
            </label>
            <input
              id="new-concept"
              value={newConcept}
              onChange={(e) => setNewConcept(e.target.value)}
              placeholder="เพิ่มหัวข้อที่อยากเข้าใจ"
              className="h-10 min-w-0 flex-1 rounded-[10px] border border-line bg-bg px-3 text-ink outline-none focus:border-acc placeholder:text-ghost"
            />
            <button className="h-10 rounded-[10px] border border-line px-4 text-sm text-ink hover:border-acc">เพิ่ม</button>
          </form>
        </div>

        {/* my summary */}
        <div className="flex flex-col rounded-[16px] border border-line bg-panel p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="m-0 text-lg font-semibold">สรุปของฉัน</h2>
            {editing ? (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="h-9 rounded-lg px-3 text-sm text-mute">
                  ยกเลิก
                </button>
                <button onClick={saveSummary} className="h-9 rounded-lg bg-acc px-4 text-sm font-semibold text-onacc">
                  บันทึก
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setDraft(doc?.summaryMd ?? "");
                  setEditing(true);
                }}
                className="h-9 rounded-lg border border-line px-3 text-sm text-ink hover:border-acc"
              >
                แก้ไข
              </button>
            )}
          </div>
          {editing ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={12}
              aria-label={`สรุป ${meta.label}`}
              placeholder={`เขียนสรุป ${meta.label} ด้วยคำของคุณเอง เช่น จุดที่ชอบลืม หรือ cheat sheet สั้นๆ (รองรับ Markdown)`}
              className="flex-1 rounded-[10px] border border-line bg-bg p-3 font-mono text-sm text-ink outline-none focus:border-acc placeholder:text-ghost"
            />
          ) : doc?.summaryMd ? (
            <Markdown>{doc.summaryMd}</Markdown>
          ) : (
            <p className="text-sm text-mute">
              ยังไม่มีสรุป กด “แก้ไข” แล้วเขียนสิ่งที่เข้าใจด้วยคำของคุณเอง เช่น cheat sheet หรือข้อควรระวัง
            </p>
          )}
        </div>

        {/* helpers */}
        <div className="rounded-[16px] border border-line bg-panel p-5">
          <h2 className="m-0 mb-1 text-lg font-semibold">ตัวช่วยพิมพ์ของภาษานี้</h2>
          <p className="mb-4 text-sm text-mute">เปิด/ปิดได้ที่นี่ ใช้ในตัวแก้ไขโค้ดตอนเพิ่มและแก้ไขโค้ด ลองพิมพ์ในช่องด้านล่างได้เลย</p>
          <ul className="mb-4 flex flex-col gap-3">
            {meta.helpers.map((h) => (
              <li key={h} className="flex items-center gap-3">
                <Switch on={helpers[h]} onChange={(v) => setHelper(h, v)} label={HELPER_INFO[h].name} />
                <div>
                  <div className="text-sm font-medium">{HELPER_INFO[h].name}</div>
                  <div className="text-xs text-mute">{HELPER_INFO[h].desc}</div>
                </div>
              </li>
            ))}
          </ul>
          <CodeEditor value={play} onChange={setPlay} lang={lang} helpers={doc?.helpers} minHeight="160px" label={`ลองพิมพ์ ${meta.label}`} />
        </div>

        {/* snippets */}
        <div className="rounded-[16px] border border-line bg-panel p-5">
          <h2 className="m-0 mb-1 text-lg font-semibold">โค้ดในภาษานี้</h2>
          <p className="mb-4 text-sm text-mute">เรียงจากที่จำได้น้อยที่สุด กดเพื่อไปฝึกทันที</p>
          {st.snippets.length === 0 ? (
            <div className="text-sm text-mute">
              ยังไม่มีโค้ด {meta.label} · <Link href="/add">เพิ่มโค้ด</Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {st.snippets.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/practice/${s.id}`}
                    className="flex items-center gap-3 rounded-[10px] border border-line px-3 py-2.5 text-ink no-underline hover:border-acc"
                  >
                    <span className="min-w-0 flex-1 truncate">{s.title}</span>
                    <span className="w-24">
                      <ProgressBar value={s.mastery} />
                    </span>
                    <span className="w-10 text-right font-mono text-xs text-mute">{s.mastery}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </motion.section>
  );
}
