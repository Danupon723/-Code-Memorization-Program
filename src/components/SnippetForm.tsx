"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { detectLanguage, HELPER_INFO, LANGUAGES, langMeta, type LangId } from "@/lib/languages";
import { resolveHelpers } from "@/lib/helpers";
import { formatNotes, parseNotes } from "@/lib/notes";
import type { Difficulty, Snippet } from "@/lib/types";
import { useData } from "./DataProvider";
import { IconTrash, IconUpload } from "./icons";
import { DIFF_LABEL } from "./ui";

const CodeEditor = dynamic(() => import("./CodeEditor").then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => <div className="h-[320px] rounded-[6px] border border-line bg-panel" />,
});

const MAX_BYTES = 200 * 1024;

const inputCls =
  "h-11 rounded-[2px] border border-line bg-panel px-3 text-ink outline-none focus:border-ink placeholder:text-ghost";

export function SnippetForm({ existing }: { existing?: Snippet }) {
  const { repo, languages } = useData();
  const router = useRouter();
  const [title, setTitle] = useState(existing?.title ?? "");
  const [lang, setLang] = useState<LangId>(existing?.language ?? "vue");
  const [tags, setTags] = useState(existing?.tags.join(" ") ?? "");
  const [diff, setDiff] = useState<Difficulty>(existing?.difficulty ?? "medium");
  const [code, setCode] = useState(existing?.code ?? "");
  const [notes, setNotes] = useState(existing ? formatNotes(existing.noteMd, existing.lineNotes) : "");
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const helpers = languages[lang]?.helpers;
  const on = resolveHelpers(lang, helpers);
  const activeHelpers = LANGUAGES[lang].helpers.filter((h) => on[h]);

  const readFile = (file: File | undefined) => {
    setDrag(false);
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setErr("ไฟล์ใหญ่เกิน 200 KB");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const txt = String(r.result).replace(/\r\n?/g, "\n");
      setCode(txt);
      setLang(detectLanguage(file.name, txt));
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
      setErr("");
    };
    r.readAsText(file);
  };

  const save = async () => {
    if (!repo) return;
    if (!code.trim()) {
      setErr("ใส่โค้ดหรืออัปโหลดไฟล์ก่อนบันทึก");
      return;
    }
    if (new Blob([code]).size > MAX_BYTES) {
      setErr("โค้ดยาวเกิน 200 KB");
      return;
    }
    setSaving(true);
    const { noteMd, lineNotes } = parseNotes(notes);
    const data = {
      title: title.trim() || "โค้ดใหม่",
      language: lang,
      code: code.replace(/\s+$/, ""),
      tags: tags.split(/[\s,]+/).map((t) => t.replace(/^#/, "")).filter(Boolean),
      difficulty: diff,
      noteMd,
      lineNotes,
    };
    try {
      if (existing) {
        await repo.updateSnippet(existing.id, data);
        router.push(`/practice/${existing.id}`);
      } else {
        await repo.createSnippet(data);
        router.push("/library");
      }
    } catch {
      setErr("บันทึกไม่สำเร็จ ลองอีกครั้ง");
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!repo || !existing) return;
    if (!window.confirm(`ลบ “${existing.title}” ออกจากคลัง?`)) return;
    await repo.deleteSnippet(existing.id);
    router.push("/library");
  };

  const groups = [
    { label: "ภาษา", items: Object.values(LANGUAGES).filter((l) => l.kind === "language") },
    { label: "เฟรมเวิร์ก", items: Object.values(LANGUAGES).filter((l) => l.kind === "framework") },
  ];

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <h1 className="mb-1 text-[32px] font-bold leading-tight tracking-tight">
        {existing ? "แก้ไขโค้ด" : "เพิ่มโค้ดที่อยากจำ"}
      </h1>
      <p className="mb-6 text-mute">วางโค้ดหรือลากไฟล์มาวาง ระบบเดาภาษาจากนามสกุลไฟล์ให้</p>

      <div className="flex flex-wrap gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              ชื่อโค้ด
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="เช่น Binary Search" className={inputCls} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              ภาษา / เฟรมเวิร์ก
              <select value={lang} onChange={(e) => setLang(e.target.value as LangId)} className={inputCls}>
                {groups.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.items.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              แท็ก (คั่นด้วยเว้นวรรค)
              <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="algorithm interview" className={inputCls} />
            </label>
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              ความยาก
              <div className="flex gap-2" role="group" aria-label="ความยาก">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDiff(d)}
                    aria-pressed={diff === d}
                    className={`h-11 flex-1 rounded-[2px] border border-line text-sm font-medium ${
                      diff === d ? "border-ink bg-acc text-onacc" : "bg-panel text-ink"
                    }`}
                  >
                    {DIFF_LABEL[d]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              readFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-wrap items-center gap-3 rounded-[6px] border border-dashed px-4 py-3 text-sm transition ${
              drag ? "border-ink bg-chip" : "border-line bg-panel"
            }`}
          >
            <IconUpload className="text-accent" />
            <span className="text-mute">ลากไฟล์มาวางที่นี่ (ไม่เกิน 200 KB) หรือ</span>
            <button onClick={() => fileRef.current?.click()} className="h-9 rounded-[2px] border border-line px-3 text-ink hover:border-ink">
              เลือกไฟล์
            </button>
            <input ref={fileRef} type="file" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">โค้ด</span>
            <CodeEditor value={code} onChange={setCode} lang={lang} helpers={helpers} label="โค้ด" />
          </div>
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
          <div className="rounded-[6px] border border-line bg-panel p-4">
            <div className="mb-2 flex items-center justify-between text-sm font-semibold">
              ตัวช่วยพิมพ์ของ {langMeta(lang).label}
              <Link href={`/languages/${lang}`} className="text-xs font-normal">
                ตั้งค่า
              </Link>
            </div>
            <ul className="flex flex-col gap-2">
              {activeHelpers.map((h) => (
                <li key={h} className="text-sm">
                  <span className="text-accent">●</span> {HELPER_INFO[h].name}
                  <span className="block pl-4 text-xs text-mute">{HELPER_INFO[h].desc}</span>
                </li>
              ))}
              {activeHelpers.length === 0 && <li className="text-sm text-mute">ปิดตัวช่วยทั้งหมดอยู่</li>}
            </ul>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            โน้ตอธิบาย
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={9}
              placeholder={"อธิบายภาพรวม (รองรับ Markdown)\n#3-5 โน้ตสำหรับบรรทัด 3 ถึง 5\n#8 โน้ตสำหรับบรรทัด 8"}
              className="rounded-[2px] border border-line bg-panel p-3 font-normal text-ink outline-none focus:border-ink placeholder:text-ghost"
            />
            <span className="text-xs font-normal text-mute">
              ขึ้นต้นบรรทัดด้วย <code className="font-mono">#3-5</code> เพื่อผูกโน้ตกับบรรทัด
            </span>
          </label>
          {err && (
            <p role="alert" className="text-sm text-bad">
              {err}
            </p>
          )}
          <button
            onClick={save}
            disabled={saving || !repo}
            className="h-12 rounded-[2px] bg-acc font-semibold text-onacc hover:border-ink disabled:opacity-60"
          >
            {saving ? "กำลังบันทึก…" : existing ? "บันทึกการแก้ไข" : "บันทึกลงคลัง"}
          </button>
          {existing && (
            <button onClick={remove} className="flex h-11 items-center justify-center gap-2 rounded-[2px] border border-line text-bad hover:border-bad">
              <IconTrash size={16} /> ลบโค้ดนี้
            </button>
          )}
        </aside>
      </div>
    </motion.section>
  );
}
