"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { langMeta, type LangId } from "@/lib/languages";
import { useData } from "./DataProvider";
import { SnippetCard } from "./SnippetCard";
import { IconSearch, IconStar } from "./icons";
import { LangDot, Pill } from "./ui";

export function LibraryView() {
  const { snippets, loaded } = useData();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<LangId | "all" | "fav">("all");

  const present = useMemo(() => [...new Set(snippets.map((s) => s.language))], [snippets]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return snippets
      .filter((s) => (filter === "all" ? true : filter === "fav" ? s.favorite : s.language === filter))
      .filter(
        (s) =>
          !needle ||
          s.title.toLowerCase().includes(needle) ||
          s.tags.some((t) => t.toLowerCase().includes(needle)) ||
          langMeta(s.language).label.toLowerCase().includes(needle),
      )
      .sort((a, b) => Number(b.favorite) - Number(a.favorite));
  }, [snippets, q, filter]);

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-[1_1_320px]">
          <h1 className="m-0 text-[32px] font-bold leading-tight tracking-tight">คลังโค้ดของฉัน</h1>
          <p className="mt-1 text-mute">เลือกโค้ดแล้วฝึกพิมพ์ตามได้ทุกเวลา ยิ่งฝึก แถบความจำยิ่งเต็ม</p>
        </div>
        <label className="flex h-11 flex-[0_1_320px] items-center gap-2 rounded-[2px] border border-line bg-panel px-3.5 focus-within:border-ink">
          <IconSearch className="text-mute" />
          <span className="sr-only">ค้นหาโค้ด</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ค้นหาชื่อ แท็ก หรือภาษา"
            className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ghost"
          />
        </label>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Pill on={filter === "all"} onClick={() => setFilter("all")}>
          ทั้งหมด
        </Pill>
        <Pill on={filter === "fav"} onClick={() => setFilter("fav")}>
          <IconStar size={14} /> โปรด
        </Pill>
        {present.map((l) => (
          <Pill key={l} on={filter === l} onClick={() => setFilter(l)}>
            <LangDot lang={l} size={8} />
            {langMeta(l).label}
          </Pill>
        ))}
        <span className="ml-auto text-sm text-mute">{list.length} โค้ด</span>
      </div>

      {!loaded ? (
        <p className="py-12 text-center text-mute">กำลังโหลดคลังโค้ด…</p>
      ) : snippets.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-line px-4 py-14 text-center">
          <p className="mb-4 text-mute">ยังไม่มีโค้ดในคลัง เริ่มจากโค้ดที่อยากจำสักชิ้น</p>
          <Link href="/add" className="rounded-[2px] bg-acc px-5 py-3 font-semibold text-onacc no-underline">
            เพิ่มโค้ดแรก
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-5">
          <AnimatePresence mode="popLayout">
            {list.map((s, i) => (
              <SnippetCard key={s.id} s={s} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
      {loaded && snippets.length > 0 && list.length === 0 && (
        <p className="px-4 py-12 text-center text-mute">ไม่พบโค้ดที่ตรงกับคำค้น ลองคำอื่น หรือกด “เพิ่มโค้ด”</p>
      )}
    </motion.section>
  );
}
