import { DICT, LESSONS } from "./content";

export type TokenColor = "text" | "keyword" | "string" | "number" | "function" | "attr";

export interface Word {
  text: string;
  from: number;
  to: number;
  color: TokenColor;
  /** worth remembering: has an entry in DICT */
  key: boolean;
}

export interface Line {
  text: string;
  indent: number;
  words: Word[];
}

const KEYWORDS = new Set(
  "const let return async await function import from if else for of try catch finally".split(" "),
);
const cache = new Map<string, Line[]>();

/** Splits a lesson into coloured words. Covers just the syntax the lessons use. */
export function parseLesson(id: string): Line[] {
  const hit = cache.get(id);
  if (hit) return hit;
  const lesson = LESSONS[id];
  let js = lesson.lang === "javascript";
  let inTag = false;
  const lines = lesson.code.split("\n").map((text): Line => {
    if (text === "</script>") js = false;
    const words: Word[] = [];
    let quote = "";
    let prev = "";
    for (const m of text.matchAll(/[A-Za-z_$@:][\w$-]*(?:\.number)?|\d+|\s+|\S/g)) {
      const t = m[0];
      const from = m.index;
      const to = from + t.length;
      let color: TokenColor = "text";
      if (!js && t === "<") inTag = true;
      if (/^['"`]$/.test(t)) {
        color = "string";
        quote = quote === t ? "" : quote || t;
      } else if (quote) color = "string";
      else if (/^\d/.test(t)) color = "number";
      else if (js && KEYWORDS.has(t)) color = "keyword";
      else if (js && text[to] === "(") color = "function";
      else if (!js && inTag && /^[A-Za-z@:]/.test(t)) color = prev === "<" || prev === "/" ? "keyword" : "attr";
      if (!js && !quote && t === ">") inTag = false;
      const key = Object.hasOwn(DICT, t) && (!quote || t.startsWith("pa-"));
      words.push({ text: t, from, to, color, key });
      if (t.trim()) prev = t;
    }
    if (text.startsWith("<script")) js = true;
    return { text, indent: /^\s*/.exec(text)![0].length, words };
  });
  cache.set(id, lines);
  return lines;
}
