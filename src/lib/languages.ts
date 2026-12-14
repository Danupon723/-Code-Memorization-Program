import type { HelperId } from "./types";

export const LANG_IDS = [
  "javascript",
  "typescript",
  "react",
  "vue",
  "vuetify",
  "nuxt",
  "html",
  "css",
  "python",
  "java",
  "c",
  "cpp",
  "csharp",
  "kotlin",
  "dart",
  "swift",
  "php",
  "go",
  "rust",
  "sql",
  "bash",
  "json",
  "yaml",
  "markdown",
  "text",
] as const;

export type LangId = (typeof LANG_IDS)[number];

export interface LangMeta {
  id: LangId;
  label: string;
  color: string;
  kind: "language" | "framework";
  /** for frameworks: the language page it builds on */
  base?: LangId;
  /** Thai description shown on the summary page */
  blurb: string;
  extensions: string[];
  /** helpers this language supports, in display order */
  helpers: HelperId[];
  /** starter checklist for the summary page */
  concepts: string[];
}

const BASIC: HelperId[] = ["closeBrackets", "autocomplete"];
const TAGS: HelperId[] = ["autoCloseTag", "autoRenameTag", "emmet"];

const GENERIC_CONCEPTS = [
  "ไวยากรณ์พื้นฐาน",
  "ตัวแปรและชนิดข้อมูล",
  "เงื่อนไขและลูป",
  "ฟังก์ชัน",
  "โครงสร้างข้อมูล",
  "การจัดการ error",
];

export const LANGUAGES: Record<LangId, LangMeta> = {
  javascript: {
    id: "javascript",
    label: "JavaScript",
    color: "#f5c518",
    kind: "language",
    blurb: "ภาษาของเว็บ ใช้ได้ทั้งเบราว์เซอร์และ Node.js",
    extensions: ["js", "mjs", "cjs"],
    helpers: BASIC,
    concepts: [
      "let / const และ scope",
      "arrow function",
      "array methods (map, filter, reduce)",
      "object และ destructuring",
      "closure",
      "Promise และ async/await",
      "DOM และ event",
      "module import/export",
    ],
  },
  typescript: {
    id: "typescript",
    label: "TypeScript",
    color: "#38bdf8",
    kind: "language",
    base: "javascript",
    blurb: "JavaScript ที่มีระบบ type ช่วยจับ bug ตั้งแต่ตอนเขียน",
    extensions: ["ts", "mts", "cts"],
    helpers: BASIC,
    concepts: [
      "type และ interface",
      "union และ narrowing",
      "generics",
      "utility types (Partial, Pick, Record)",
      "enum และ literal types",
      "การตั้งค่า tsconfig",
    ],
  },
  react: {
    id: "react",
    label: "React",
    color: "#61dafb",
    kind: "framework",
    base: "javascript",
    blurb: "ไลบรารีสร้าง UI ด้วยคอมโพเนนต์และ JSX",
    extensions: ["jsx", "tsx"],
    helpers: [...BASIC, "autoCloseTag", "autoRenameTag", "mdi"],
    concepts: [
      "JSX และ props",
      "useState",
      "useEffect และ dependency array",
      "การ render list ด้วย key",
      "event handling",
      "custom hooks",
      "context",
      "useMemo / useCallback",
    ],
  },
  vue: {
    id: "vue",
    label: "Vue",
    color: "#42b883",
    kind: "framework",
    base: "javascript",
    blurb: "เฟรมเวิร์ก JavaScript แบบ Single File Component (SFC)",
    extensions: ["vue"],
    helpers: [...BASIC, ...TAGS, "vueDirectives", "vuetify", "mdi"],
    concepts: [
      "โครงสร้าง SFC: template / script / style",
      "ref() และ reactive()",
      "computed และ watch",
      "v-if / v-show / v-for",
      "v-model กับฟอร์ม",
      "props และ emit",
      "lifecycle: onMounted",
      "slots",
      "composables",
      "Vue Router / Pinia",
    ],
  },
  vuetify: {
    id: "vuetify",
    label: "Vuetify",
    color: "#5c9dff",
    kind: "framework",
    base: "vue",
    blurb: "UI เฟรมเวิร์ก Material Design บน Vue ใช้คู่กับไอคอน @mdi/font",
    extensions: [],
    helpers: [...BASIC, ...TAGS, "vueDirectives", "vuetify", "mdi"],
    concepts: [
      "ติดตั้ง createVuetify + @mdi/font",
      "v-app / v-main / layout",
      "v-btn และ variant",
      "v-card และส่วนย่อย",
      "grid: v-container v-row v-col",
      "v-text-field + rules",
      "ไอคอน mdi-* และ v-icon",
      "theme และสี",
      "v-data-table",
      "spacing helper (pa-4, mt-2)",
    ],
  },
  nuxt: {
    id: "nuxt",
    label: "Nuxt",
    color: "#00dc82",
    kind: "framework",
    base: "vue",
    blurb: "เฟรมเวิร์ก full-stack บน Vue (SSR, routing จากโฟลเดอร์)",
    extensions: [],
    helpers: [...BASIC, ...TAGS, "vueDirectives", "vuetify", "mdi"],
    concepts: [
      "โครงสร้างโฟลเดอร์ pages / components",
      "auto-import",
      "useFetch / useAsyncData",
      "layouts และ middleware",
      "server routes",
      "nuxt.config",
    ],
  },
  html: {
    id: "html",
    label: "HTML",
    color: "#fb7185",
    kind: "language",
    blurb: "ภาษามาร์กอัปสำหรับโครงสร้างหน้าเว็บ",
    extensions: ["html", "htm"],
    helpers: [...BASIC, ...TAGS, "mdi"],
    concepts: [
      "โครงสร้างเอกสาร (head / body)",
      "semantic tags",
      "ฟอร์มและ input",
      "ลิงก์และรูปภาพ",
      "ตาราง",
      "attribute และ accessibility",
    ],
  },
  css: {
    id: "css",
    label: "CSS",
    color: "#c084fc",
    kind: "language",
    blurb: "ภาษาจัดหน้าตาเว็บ",
    extensions: ["css", "scss"],
    helpers: [...BASIC, "emmet"],
    concepts: [
      "selector และ specificity",
      "box model",
      "flexbox",
      "grid",
      "position",
      "responsive / media query",
      "ตัวแปร CSS",
      "transition และ animation",
    ],
  },
  python: {
    id: "python",
    label: "Python",
    color: "#4f8cff",
    kind: "language",
    blurb: "ภาษาอ่านง่าย ใช้ทั้งงานข้อมูล AI และเว็บ",
    extensions: ["py"],
    helpers: BASIC,
    concepts: [
      "ตัวแปรและชนิดข้อมูล",
      "list / dict / set / tuple",
      "if / for / while",
      "ฟังก์ชันและ *args, **kwargs",
      "list comprehension",
      "class และ OOP",
      "try / except",
      "module และ import",
    ],
  },
  java: {
    id: "java",
    label: "Java",
    color: "#f97316",
    kind: "language",
    blurb: "ภาษา OOP ที่ใช้มากในองค์กรและ Android",
    extensions: ["java"],
    helpers: BASIC,
    concepts: ["class และ object", "main method", "ชนิดข้อมูลและ String", "array และ ArrayList", "interface และ inheritance", "exception", "generics", "stream API"],
  },
  c: {
    id: "c",
    label: "C",
    color: "#a8b9cc",
    kind: "language",
    blurb: "ภาษาระดับล่าง ใกล้ฮาร์ดแวร์",
    extensions: ["c", "h"],
    helpers: BASIC,
    concepts: ["main และ printf/scanf", "ชนิดข้อมูล", "pointer", "array และ string", "struct", "malloc / free", "header file"],
  },
  cpp: {
    id: "cpp",
    label: "C++",
    color: "#a78bfa",
    kind: "language",
    base: "c",
    blurb: "C ที่เพิ่ม OOP และ STL",
    extensions: ["cpp", "cc", "cxx", "hpp", "hh"],
    helpers: BASIC,
    concepts: ["iostream", "class", "reference และ pointer", "vector / map (STL)", "template", "smart pointer", "algorithm (sort, find)"],
  },
  csharp: {
    id: "csharp",
    label: "C#",
    color: "#c06bd0",
    kind: "language",
    blurb: "ภาษาของ .NET และ Unity",
    extensions: ["cs"],
    helpers: BASIC,
    concepts: ["class และ property", "LINQ", "async/await", "interface", "List / Dictionary", "exception"],
  },
  kotlin: {
    id: "kotlin",
    label: "Kotlin",
    color: "#a97bff",
    kind: "language",
    blurb: "ภาษาหลักของ Android ยุคใหม่",
    extensions: ["kt", "kts"],
    helpers: BASIC,
    concepts: ["val / var", "null safety", "data class", "when expression", "lambda และ collection", "coroutine"],
  },
  dart: {
    id: "dart",
    label: "Dart / Flutter",
    color: "#38a3e8",
    kind: "language",
    blurb: "ภาษาของ Flutter สำหรับแอปมือถือ",
    extensions: ["dart"],
    helpers: BASIC,
    concepts: ["ตัวแปรและ null safety", "class และ constructor", "Future / async", "Widget: Stateless / Stateful", "List / Map", "build method"],
  },
  swift: {
    id: "swift",
    label: "Swift",
    color: "#fa7343",
    kind: "language",
    blurb: "ภาษาของ iOS และ macOS",
    extensions: ["swift"],
    helpers: BASIC,
    concepts: ["let / var", "optional", "struct vs class", "closure", "protocol", "SwiftUI View"],
  },
  php: {
    id: "php",
    label: "PHP",
    color: "#8892bf",
    kind: "language",
    blurb: "ภาษาฝั่งเซิร์ฟเวอร์ของเว็บ",
    extensions: ["php"],
    helpers: BASIC,
    concepts: ["ตัวแปร $ และ echo", "array", "function", "class", "form และ $_POST", "PDO / ฐานข้อมูล"],
  },
  go: {
    id: "go",
    label: "Go",
    color: "#00add8",
    kind: "language",
    blurb: "ภาษาเรียบง่าย เร็ว เด่นเรื่อง concurrency",
    extensions: ["go"],
    helpers: BASIC,
    concepts: ["package และ import", ":= และชนิดข้อมูล", "slice และ map", "struct และ method", "interface", "error handling", "goroutine และ channel"],
  },
  rust: {
    id: "rust",
    label: "Rust",
    color: "#dea584",
    kind: "language",
    blurb: "ภาษาเร็วและปลอดภัยเรื่องหน่วยความจำ",
    extensions: ["rs"],
    helpers: BASIC,
    concepts: ["ownership และ borrowing", "let / mut", "struct และ impl", "enum และ match", "Option / Result", "trait", "Vec และ iterator"],
  },
  sql: {
    id: "sql",
    label: "SQL",
    color: "#f472b6",
    kind: "language",
    blurb: "ภาษาสำหรับดึงและจัดการข้อมูลในฐานข้อมูล",
    extensions: ["sql"],
    helpers: [...BASIC, "sqlUpper"],
    concepts: ["SELECT / WHERE", "JOIN", "GROUP BY / HAVING", "ORDER BY / LIMIT", "subquery", "INSERT / UPDATE / DELETE", "index"],
  },
  bash: {
    id: "bash",
    label: "Bash",
    color: "#89e051",
    kind: "language",
    blurb: "สคริปต์ shell สำหรับงาน command line",
    extensions: ["sh", "bash", "zsh"],
    helpers: BASIC,
    concepts: ["คำสั่งพื้นฐาน (ls, cd, grep)", "ตัวแปรและ $()", "if / for", "pipe และ redirect", "function", "สิทธิ์ไฟล์ chmod"],
  },
  json: {
    id: "json",
    label: "JSON",
    color: "#94a3b8",
    kind: "language",
    blurb: "รูปแบบข้อมูลแบบ key-value",
    extensions: ["json"],
    helpers: BASIC,
    concepts: ["object และ array", "ชนิดค่า (string, number, boolean, null)", "การซ้อนกัน"],
  },
  yaml: {
    id: "yaml",
    label: "YAML",
    color: "#cb171e",
    kind: "language",
    blurb: "ไฟล์ตั้งค่าที่อ่านง่าย ใช้เยื้องแทนวงเล็บ",
    extensions: ["yaml", "yml"],
    helpers: BASIC,
    concepts: ["key: value", "list ด้วย -", "การเยื้อง", "multi-line string"],
  },
  markdown: {
    id: "markdown",
    label: "Markdown",
    color: "#e2e8f0",
    kind: "language",
    blurb: "ภาษาเขียนเอกสารแบบง่าย",
    extensions: ["md", "markdown"],
    helpers: BASIC,
    concepts: ["หัวข้อ #", "ลิสต์", "ลิงก์และรูป", "code block", "ตาราง"],
  },
  text: {
    id: "text",
    label: "อื่นๆ",
    color: "#94a3b8",
    kind: "language",
    blurb: "ข้อความทั่วไป",
    extensions: ["txt"],
    helpers: BASIC,
    concepts: GENERIC_CONCEPTS,
  },
};

export const HELPER_INFO: Record<HelperId, { name: string; desc: string }> = {
  closeBrackets: { name: "ปิดวงเล็บ/เครื่องหมายคำพูด", desc: "พิมพ์ ( [ { \" แล้วปิดให้เอง" },
  autocomplete: { name: "Autocomplete", desc: "เด้งรายการคำ keyword และ snippet ระหว่างพิมพ์" },
  autoCloseTag: { name: "Auto close tag", desc: "พิมพ์ <div> แล้วได้ </div> ทันที" },
  autoRenameTag: { name: "Auto rename tag", desc: "แก้ชื่อแท็กเปิด แท็กปิดเปลี่ยนตาม" },
  emmet: { name: "Emmet", desc: "พิมพ์ ul>li*3 แล้วกด Tab" },
  vueDirectives: { name: "Vue directives", desc: "v-if v-for v-model @click :prop และ ref/computed" },
  vuetify: { name: "Vuetify components", desc: "v-btn v-card v-row v-col พร้อม prop ที่ใช้บ่อย" },
  mdi: { name: "ไอคอน @mdi/font", desc: "พิมพ์ mdi- แล้วเลือกไอคอนพร้อมรูปตัวอย่าง" },
  sqlUpper: { name: "Keyword ตัวพิมพ์ใหญ่", desc: "เติม SELECT, GROUP BY เป็นตัวพิมพ์ใหญ่" },
};

export function langMeta(id: string): LangMeta {
  return LANGUAGES[id as LangId] ?? LANGUAGES.text;
}

export function isLangId(id: string): id is LangId {
  return id in LANGUAGES;
}

/** Guess a language from a file name and (optionally) its content. */
export function detectLanguage(fileName: string, content = ""): LangId {
  const ext = (fileName.split(".").pop() ?? "").toLowerCase();
  let found: LangId = "text";
  for (const meta of Object.values(LANGUAGES)) {
    if (meta.extensions.includes(ext)) {
      found = meta.id;
      break;
    }
  }
  if (found === "vue" && /<v-[a-z]/.test(content)) return "vuetify";
  if (found === "javascript" || found === "typescript") {
    if (/from\s+['"]react['"]/.test(content)) return "react";
  }
  return found;
}

/** Languages that build on this one (e.g. vue -> vuetify, nuxt). */
export function childFrameworks(id: LangId): LangMeta[] {
  return Object.values(LANGUAGES).filter((l) => l.base === id);
}
