import {
  snippet,
  startCompletion,
  snippetCompletion as snip,
  type Completion,
  type CompletionContext,
  type CompletionResult,
  type CompletionSource,
} from "@codemirror/autocomplete";
import { VUETIFY_COMPONENTS, VUETIFY_VALUES, vuetifyProps } from "./vuetify";

// ---------- helpers ----------

/** Text from the start of the line to the cursor. */
function before(ctx: CompletionContext): string {
  const line = ctx.state.doc.lineAt(ctx.pos);
  return line.text.slice(0, ctx.pos - line.from);
}

/** Text from up to 2000 chars back, to detect "inside an open tag". */
function lookback(ctx: CompletionContext): string {
  return ctx.state.sliceDoc(Math.max(0, ctx.pos - 2000), ctx.pos);
}

/** If the cursor is inside an open tag, the tag name and the attribute being typed. */
function openTagContext(ctx: CompletionContext): { tag: string; attr: string; inValue: string | null } | null {
  const text = lookback(ctx);
  const lt = text.lastIndexOf("<");
  if (lt < 0 || text.lastIndexOf(">") > lt) return null;
  const inside = text.slice(lt + 1);
  const m = inside.match(/^([A-Za-z][\w.-]*)\s/);
  if (!m) return null;
  const val = inside.match(/([\w:@.#-]+)="([^"]*)$/);
  if (val) return { tag: m[1], attr: val[1], inValue: val[2] };
  const attr = inside.match(/\s([\w:@.#-]*)$/);
  if (!attr) return null;
  return { tag: m[1], attr: attr[1], inValue: null };
}

// ---------- Vue directives + composition API ----------

const VUE_DIRECTIVES: Completion[] = [
  snip('v-if="${}"', { label: "v-if", type: "keyword", detail: "แสดงเมื่อเงื่อนไขจริง" }),
  snip('v-else-if="${}"', { label: "v-else-if", type: "keyword" }),
  { label: "v-else", type: "keyword" },
  snip('v-for="${item} in ${items}" :key="${item}.id"', { label: "v-for", type: "keyword", detail: "วนลูปแสดงรายการ" }),
  snip('v-show="${}"', { label: "v-show", type: "keyword" }),
  snip('v-model="${}"', { label: "v-model", type: "keyword", detail: ":value + @input" }),
  snip('v-bind="${}"', { label: "v-bind", type: "keyword" }),
  snip('v-on="${}"', { label: "v-on", type: "keyword" }),
  snip('v-html="${}"', { label: "v-html", type: "keyword" }),
  snip('v-text="${}"', { label: "v-text", type: "keyword" }),
  snip("v-slot:${default}", { label: "v-slot", type: "keyword" }),
  { label: "v-once", type: "keyword" },
  snip('@click="${}"', { label: "@click", type: "event" }),
  snip('@submit.prevent="${}"', { label: "@submit.prevent", type: "event" }),
  snip('@input="${}"', { label: "@input", type: "event" }),
  snip('@change="${}"', { label: "@change", type: "event" }),
  snip('@keyup.enter="${}"', { label: "@keyup.enter", type: "event" }),
  snip(':class="${}"', { label: ":class", type: "property" }),
  snip(':style="${}"', { label: ":style", type: "property" }),
  snip(':key="${}"', { label: ":key", type: "property" }),
  snip(':disabled="${}"', { label: ":disabled", type: "property" }),
  snip("#${default}", { label: "#slot", type: "keyword" }),
];

const VUE_API: Completion[] = [
  snip("ref(${})", { label: "ref", type: "function", detail: "vue", info: "ค่า reactive ตัวเดียว อ่าน/เขียนผ่าน .value" }),
  snip("reactive({${}})", { label: "reactive", type: "function", detail: "vue" }),
  snip("computed(() => ${})", { label: "computed", type: "function", detail: "vue" }),
  snip("watch(${source}, (newVal, oldVal) => {\n\t${}\n})", { label: "watch", type: "function", detail: "vue" }),
  snip("watchEffect(() => {\n\t${}\n})", { label: "watchEffect", type: "function", detail: "vue" }),
  snip("onMounted(() => {\n\t${}\n})", { label: "onMounted", type: "function", detail: "vue" }),
  snip("onUnmounted(() => {\n\t${}\n})", { label: "onUnmounted", type: "function", detail: "vue" }),
  snip("defineProps<{\n\t${}\n}>()", { label: "defineProps", type: "function", detail: "vue" }),
  snip("defineEmits<{\n\t${}\n}>()", { label: "defineEmits", type: "function", detail: "vue" }),
  snip("defineModel(${})", { label: "defineModel", type: "function", detail: "vue" }),
  snip("nextTick(${})", { label: "nextTick", type: "function", detail: "vue" }),
  snip("toRefs(${})", { label: "toRefs", type: "function", detail: "vue" }),
  snip("provide(${key}, ${value})", { label: "provide", type: "function", detail: "vue" }),
  snip("inject(${key})", { label: "inject", type: "function", detail: "vue" }),
  snip("import { ${ref} } from 'vue'", { label: "import vue", type: "keyword", detail: "snippet" }),
];

const VUE_BLOCKS: Completion[] = [
  snip("<script setup>\n${}\n</script>", { label: "<script setup>", type: "keyword", detail: "snippet" }),
  snip('<script setup lang="ts">\n${}\n</script>', { label: '<script setup lang="ts">', type: "keyword", detail: "snippet" }),
  snip("<template>\n\t${}\n</template>", { label: "<template>", type: "keyword", detail: "snippet" }),
  snip("<style scoped>\n${}\n</style>", { label: "<style scoped>", type: "keyword", detail: "snippet" }),
  snip("<template>\n\t<div>${}</div>\n</template>\n\n<script setup>\nimport { ref } from 'vue'\n</script>\n\n<style scoped>\n</style>", {
    label: "vbase",
    type: "keyword",
    detail: "โครง SFC",
  }),
];

export const vueDirectiveSource: CompletionSource = (ctx) => {
  const tag = openTagContext(ctx);
  if (tag && tag.inValue === null) {
    const word = ctx.matchBefore(/[\w:@.#-]*/);
    if (!word || (word.from === word.to && !ctx.explicit)) return null;
    return { from: word.from, options: VUE_DIRECTIVES, validFor: /^[\w:@.#-]*$/ };
  }
  const line = before(ctx);
  if (/^\s*<?[\w ]*$/.test(line) && /^\s*</.test(line)) {
    const w = ctx.matchBefore(/<[\w ]*/);
    if (w) return { from: w.from, options: VUE_BLOCKS };
  }
  if (/^\s*vb?a?s?e?$/.test(line)) {
    const w = ctx.matchBefore(/\w+/);
    if (w) return { from: w.from, options: VUE_BLOCKS.slice(-1) };
  }
  // inside <script>: composition API
  const text = lookback(ctx);
  const s = text.lastIndexOf("<script");
  if (s >= 0 && text.lastIndexOf("</script>") < s) {
    const w = ctx.matchBefore(/\w+/);
    if (!w || w.to - w.from < 1) return null;
    return { from: w.from, options: VUE_API, validFor: /^\w*$/ };
  }
  return null;
};

// ---------- Vuetify ----------

const VUETIFY_TAGS: Completion[] = Object.keys(VUETIFY_COMPONENTS).map((name) => ({
  label: name,
  type: "type",
  detail: "Vuetify",
  boost: 2,
}));

export const vuetifySource: CompletionSource = (ctx) => {
  const tagStart = ctx.matchBefore(/<\/?v-[\w-]*$/) ?? ctx.matchBefore(/<\/?v$/);
  if (tagStart) {
    const slash = ctx.state.sliceDoc(tagStart.from, tagStart.from + 2) === "</" ? 2 : 1;
    return { from: tagStart.from + slash, options: VUETIFY_TAGS, validFor: /^[\w-]*$/ };
  }
  const tag = openTagContext(ctx);
  if (!tag || !VUETIFY_COMPONENTS[tag.tag]) return null;
  if (tag.inValue !== null) {
    const values = VUETIFY_VALUES[tag.attr.replace(/^:/, "")];
    if (!values) return null;
    const w = ctx.matchBefore(/[\w-]*/);
    return { from: w ? w.from : ctx.pos, options: values.map((v) => ({ label: v, type: "constant" })), validFor: /^[\w-]*$/ };
  }
  const word = ctx.matchBefore(/[\w:@.-]*/);
  if (!word || (word.from === word.to && !ctx.explicit)) return null;
  const opts: Completion[] = vuetifyProps(tag.tag).map((p) => {
    const tpl = snippet(`${p}="\${}"`);
    const hasValues = Boolean(VUETIFY_VALUES[p]);
    return {
      label: p,
      type: "property",
      detail: tag.tag,
      boost: 1,
      apply: (view, completion, from, to) => {
        tpl(view, completion, from, to);
        // open the value list right away, e.g. variant="│" → tonal, outlined…
        if (hasValues) setTimeout(() => startCompletion(view), 0);
      },
    } satisfies Completion;
  });
  return { from: word.from, options: opts, validFor: /^[\w:@.-]*$/ };
};

// ---------- @mdi/font icons ----------

let mdiNames: Promise<string[]> | null = null;
function loadMdi(): Promise<string[]> {
  if (!mdiNames) {
    mdiNames = fetch("/mdi-icons.json")
      .then((r) => r.json() as Promise<string[]>)
      .catch(() => {
        mdiNames = null;
        return [];
      });
  }
  return mdiNames;
}

function mdiInfo(name: string) {
  return () => {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "10px";
    const i = document.createElement("span");
    i.className = `mdi mdi-${name}`;
    const t = document.createElement("code");
    t.textContent = `mdi-${name}`;
    wrap.append(i, t);
    return wrap;
  };
}

export const mdiSource: CompletionSource = async (ctx): Promise<CompletionResult | null> => {
  const w = ctx.matchBefore(/mdi-[\w-]*/);
  if (!w) return null;
  const names = await loadMdi();
  const typed = ctx.state.sliceDoc(w.from + 4, w.to).toLowerCase();
  const filtered = names.filter((n) => n.includes(typed)).slice(0, 300);
  return {
    from: w.from,
    options: filtered.map((n) => ({
      label: `mdi-${n}`,
      type: "icon",
      info: mdiInfo(n),
      boost: n.startsWith(typed) ? 1 : 0,
    })),
    filter: false,
  };
};

/** Render a little icon in front of mdi completions. */
export const mdiIconAddon = {
  render(completion: Completion) {
    if (completion.type !== "icon") return null;
    const el = document.createElement("span");
    el.className = `mdi ${completion.label}`;
    el.style.marginRight = "6px";
    return el;
  },
  position: 20,
};

// ---------- SQL keywords upper-case ----------

const SQL_KW = [
  "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "JOIN", "LEFT JOIN",
  "RIGHT JOIN", "INNER JOIN", "ON", "AS", "AND", "OR", "NOT", "IN", "IS NULL", "IS NOT NULL", "LIKE",
  "BETWEEN", "DISTINCT", "COUNT", "SUM", "AVG", "MIN", "MAX", "INSERT INTO", "VALUES", "UPDATE", "SET",
  "DELETE FROM", "CREATE TABLE", "PRIMARY KEY", "FOREIGN KEY", "REFERENCES", "DESC", "ASC", "UNION",
  "CASE", "WHEN", "THEN", "ELSE", "END", "EXISTS", "CREATE INDEX", "ALTER TABLE", "DROP TABLE",
];

export const sqlUpperSource: CompletionSource = (ctx) => {
  const w = ctx.matchBefore(/[A-Za-z_]+/);
  if (!w || w.to - w.from < 2) return null;
  return {
    from: w.from,
    options: SQL_KW.map((k) => ({ label: k, type: "keyword", boost: 3 })),
    validFor: /^[A-Za-z_]*$/,
  };
};

// ---------- small per-language snippets ----------

export const LANGUAGE_SNIPPETS: Record<string, Completion[]> = {
  python: [
    snip("def ${name}(${args}):\n\t${pass}", { label: "def", type: "keyword", detail: "ฟังก์ชัน" }),
    snip("class ${Name}:\n\tdef __init__(self${, args}):\n\t\t${pass}", { label: "class", type: "keyword", detail: "คลาส" }),
    snip("for ${item} in ${items}:\n\t${pass}", { label: "for", type: "keyword", detail: "ลูป" }),
    snip("if __name__ == \"__main__\":\n\t${main()}", { label: "ifmain", type: "keyword", detail: "snippet" }),
    snip("with open(${path}) as f:\n\t${}", { label: "with open", type: "keyword", detail: "snippet" }),
    snip("try:\n\t${}\nexcept ${Exception} as e:\n\t${}", { label: "try", type: "keyword", detail: "snippet" }),
  ],
  java: [
    snip("public static void main(String[] args) {\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("public class ${Name} {\n\t${}\n}", { label: "class", type: "keyword", detail: "snippet" }),
    snip("System.out.println(${});", { label: "sout", type: "function", detail: "println" }),
    snip("for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}", { label: "fori", type: "keyword", detail: "snippet" }),
  ],
  c: [
    snip("#include <stdio.h>\n\nint main(void) {\n\t${}\n\treturn 0;\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("printf(\"${}\\n\");", { label: "printf", type: "function" }),
    snip("for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}", { label: "fori", type: "keyword", detail: "snippet" }),
  ],
  cpp: [
    snip("#include <iostream>\n\nint main() {\n\t${}\n\treturn 0;\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("std::cout << ${} << std::endl;", { label: "cout", type: "function" }),
    snip("class ${Name} {\npublic:\n\t${}\n};", { label: "class", type: "keyword", detail: "snippet" }),
    snip("for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}", { label: "fori", type: "keyword", detail: "snippet" }),
  ],
  csharp: [
    snip("static void Main(string[] args)\n{\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("public class ${Name}\n{\n\t${}\n}", { label: "class", type: "keyword", detail: "snippet" }),
    snip("Console.WriteLine(${});", { label: "cw", type: "function", detail: "WriteLine" }),
  ],
  kotlin: [
    snip("fun main() {\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("fun ${name}(${}): ${Unit} {\n\t${}\n}", { label: "fun", type: "keyword", detail: "snippet" }),
    snip("data class ${Name}(${val id: Int})", { label: "data class", type: "keyword", detail: "snippet" }),
  ],
  dart: [
    snip("void main() {\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("class ${Name} extends StatelessWidget {\n\tconst ${Name}({super.key});\n\n\t@override\n\tWidget build(BuildContext context) {\n\t\treturn ${Container()};\n\t}\n}", {
      label: "stless",
      type: "keyword",
      detail: "StatelessWidget",
    }),
  ],
  swift: [
    snip("func ${name}(${}) -> ${Void} {\n\t${}\n}", { label: "func", type: "keyword", detail: "snippet" }),
    snip("struct ${Name}: View {\n\tvar body: some View {\n\t\t${Text(\"Hello\")}\n\t}\n}", { label: "view", type: "keyword", detail: "SwiftUI" }),
  ],
  go: [
    snip("func ${name}(${}) ${} {\n\t${}\n}", { label: "func", type: "keyword", detail: "snippet" }),
    snip("package main\n\nimport \"fmt\"\n\nfunc main() {\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("if err != nil {\n\treturn ${err}\n}", { label: "iferr", type: "keyword", detail: "snippet" }),
    snip("fmt.Println(${})", { label: "fmt.Println", type: "function" }),
  ],
  rust: [
    snip("fn ${name}(${}) -> ${()} {\n\t${}\n}", { label: "fn", type: "keyword", detail: "snippet" }),
    snip("fn main() {\n\t${}\n}", { label: "main", type: "keyword", detail: "snippet" }),
    snip("println!(\"${}\");", { label: "println!", type: "function" }),
    snip("match ${value} {\n\t${} => ${},\n\t_ => ${},\n}", { label: "match", type: "keyword", detail: "snippet" }),
  ],
  php: [
    snip("function ${name}(${}) {\n\t${}\n}", { label: "function", type: "keyword", detail: "snippet" }),
    snip("foreach (${$items} as ${$item}) {\n\t${}\n}", { label: "foreach", type: "keyword", detail: "snippet" }),
    snip("echo ${};", { label: "echo", type: "keyword" }),
  ],
  bash: [
    snip("#!/usr/bin/env bash\nset -euo pipefail\n${}", { label: "shebang", type: "keyword", detail: "snippet" }),
    snip("if [ ${} ]; then\n\t${}\nfi", { label: "if", type: "keyword", detail: "snippet" }),
    snip("for ${f} in ${}; do\n\t${}\ndone", { label: "for", type: "keyword", detail: "snippet" }),
  ],
};

export function snippetSource(options: Completion[]): CompletionSource {
  return (ctx) => {
    const w = ctx.matchBefore(/[\w!.]+/);
    if (!w || (w.from === w.to && !ctx.explicit)) return null;
    return { from: w.from, options, validFor: /^[\w!.]*$/ };
  };
}
