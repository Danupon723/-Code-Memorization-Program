"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { langMeta } from "@/lib/languages";
import type { Snippet } from "@/lib/types";
import { DIFF_LABEL, LangDot, ProgressBar } from "./ui";
import { IconStar } from "./icons";

export function SnippetCard({ s, index }: { s: Snippet; index: number }) {
  const meta = langMeta(s.language);
  const lines = s.code.split("\n").length;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: Math.min(index, 10) * 0.05 }}
      whileHover={{ y: -4 }}
    >
      <Link
        href={`/practice/${s.id}`}
        className="group flex h-full flex-col gap-3 rounded-[14px] border border-line bg-panel p-[18px] text-ink no-underline transition-[border-color,box-shadow] hover:border-acc hover:shadow-[0_14px_30px_-16px_var(--acc)]"
      >
        <div className="flex items-center gap-2 text-[13px]">
          <LangDot lang={s.language} />
          <span className="font-semibold">{meta.label}</span>
          <span className="text-mute">· {lines} บรรทัด</span>
          {s.favorite && <IconStar filled size={14} className="text-[#f5c518]" />}
          <span className="ml-auto rounded-full bg-chip px-2.5 py-0.5 text-mute">{DIFF_LABEL[s.difficulty]}</span>
        </div>
        <div className="text-lg font-semibold leading-snug">{s.title}</div>
        <pre className="m-0 h-24 overflow-hidden rounded-lg bg-bg px-3 py-2.5 font-mono text-xs leading-relaxed text-mute [mask-image:linear-gradient(#000_55%,transparent)]">
          {s.code.split("\n").slice(0, 6).join("\n")}
        </pre>
        {s.tags.length > 0 && <div className="text-[13px] text-acc2">{s.tags.map((t) => `#${t}`).join("  ")}</div>}
        <div className="mt-auto">
          <div className="mb-1.5 flex justify-between text-[13px] text-mute">
            <span>ความจำ {s.mastery}%</span>
            <span>{s.bestWpm ? `ดีสุด ${s.bestWpm} WPM` : "ยังไม่เคยฝึก"}</span>
          </div>
          <ProgressBar value={s.mastery} delay={index * 70} />
        </div>
      </Link>
    </motion.div>
  );
}
