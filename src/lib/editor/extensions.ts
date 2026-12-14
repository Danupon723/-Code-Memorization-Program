import { EditorState, Prec, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { StreamLanguage, LanguageSupport, indentUnit } from "@codemirror/language";
import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completeAnyWord,
  completionKeymap,
  type CompletionSource,
} from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import type { LangId } from "../languages";
import type { HelperSettings } from "../types";
import { resolveHelpers } from "../helpers";
import type { HelperId } from "../types";
import { autoCloseTagFallback, autoRenameTag } from "./autoRenameTag";
import {
  LANGUAGE_SNIPPETS,
  mdiIconAddon,
  mdiSource,
  snippetSource,
  sqlUpperSource,
  vueDirectiveSource,
  vuetifySource,
} from "./completions";

async function languageSupport(lang: LangId, h: Record<HelperId, boolean>): Promise<Extension> {
  switch (lang) {
    case "javascript":
    case "typescript":
    case "react": {
      const m = await import("@codemirror/lang-javascript");
      const jsx = lang === "react";
      const ts = lang !== "javascript";
      const base = jsx ? (ts ? m.tsxLanguage : m.jsxLanguage) : ts ? m.typescriptLanguage : m.javascriptLanguage;
      return new LanguageSupport(base, [
        base.data.of({ autocomplete: ts ? m.typescriptSnippets : m.snippets }),
        base.data.of({ autocomplete: m.localCompletionSource }),
        jsx && h.autoCloseTag ? m.autoCloseTags : [],
      ]);
    }
    case "html": {
      const { html } = await import("@codemirror/lang-html");
      return html({ autoCloseTags: h.autoCloseTag });
    }
    case "vue":
    case "vuetify":
    case "nuxt": {
      const [{ html }, { vue }] = await Promise.all([import("@codemirror/lang-html"), import("@codemirror/lang-vue")]);
      return vue({ base: html({ autoCloseTags: h.autoCloseTag, selfClosingTags: true }) });
    }
    case "css": {
      const { css } = await import("@codemirror/lang-css");
      return css();
    }
    case "python": {
      const { python } = await import("@codemirror/lang-python");
      return python();
    }
    case "java": {
      const { java } = await import("@codemirror/lang-java");
      return java();
    }
    case "c":
    case "cpp": {
      const { cpp } = await import("@codemirror/lang-cpp");
      return cpp();
    }
    case "php": {
      const { php } = await import("@codemirror/lang-php");
      return php({ plain: true });
    }
    case "go": {
      const { go } = await import("@codemirror/lang-go");
      return go();
    }
    case "rust": {
      const { rust } = await import("@codemirror/lang-rust");
      return rust();
    }
    case "sql": {
      const { sql } = await import("@codemirror/lang-sql");
      return sql({ upperCaseKeywords: h.sqlUpper });
    }
    case "json": {
      const { json } = await import("@codemirror/lang-json");
      return json();
    }
    case "yaml": {
      const { yaml } = await import("@codemirror/lang-yaml");
      return yaml();
    }
    case "markdown": {
      const { markdown } = await import("@codemirror/lang-markdown");
      return markdown();
    }
    case "csharp":
    case "kotlin":
    case "dart": {
      const m = await import("@codemirror/legacy-modes/mode/clike");
      return StreamLanguage.define(lang === "csharp" ? m.csharp : lang === "kotlin" ? m.kotlin : m.dart);
    }
    case "swift": {
      const { swift } = await import("@codemirror/legacy-modes/mode/swift");
      return StreamLanguage.define(swift);
    }
    case "bash": {
      const { shell } = await import("@codemirror/legacy-modes/mode/shell");
      return StreamLanguage.define(shell);
    }
    default:
      return [];
  }
}

function emmetSyntax(lang: LangId): string | null {
  if (lang === "html") return "html";
  if (lang === "css") return "css";
  if (lang === "vue" || lang === "vuetify" || lang === "nuxt") return "vue";
  if (lang === "react") return "jsx";
  return null;
}

/**
 * Build the CodeMirror extensions for a language with the user's helper
 * settings. Language packages are loaded lazily.
 */
export async function buildExtensions(
  lang: LangId,
  saved: HelperSettings | undefined,
  opts: { indent?: string; extraSources?: CompletionSource[]; wrap?: boolean } = {},
): Promise<Extension[]> {
  const h = resolveHelpers(lang, saved);
  const exts: Extension[] = [
    Prec.highest(indentUnit.of(opts.indent ?? (lang === "python" ? "    " : "  "))),
    EditorState.tabSize.of(4),
    await languageSupport(lang, h),
  ];

  if (h.closeBrackets) exts.push(closeBrackets(), keymap.of(closeBracketsKeymap));
  if (h.autoRenameTag) exts.push(autoRenameTag());
  if (h.autoCloseTag && (lang === "vue" || lang === "nuxt" || lang === "vuetify")) exts.push(autoCloseTagFallback());

  const emmet = emmetSyntax(lang);
  if (h.emmet && emmet) {
    const { abbreviationTracker } = await import("@emmetio/codemirror6-plugin");
    exts.push(abbreviationTracker({ syntax: emmet as never }));
  }

  if (h.autocomplete) {
    const extra: CompletionSource[] = [];
    if (h.vueDirectives) extra.push(vueDirectiveSource);
    if (h.vuetify) extra.push(vuetifySource);
    if (h.mdi) extra.push(mdiSource);
    if (h.sqlUpper) extra.push(sqlUpperSource);
    const snips = LANGUAGE_SNIPPETS[lang];
    if (snips) extra.push(snippetSource(snips));
    if (opts.extraSources?.length) extra.push(...opts.extraSources);
    else extra.push(completeAnyWord); // practice mode offers the ghost code's words instead
    exts.push(
      EditorState.languageData.of(() => extra.map((autocomplete) => ({ autocomplete }))),
      autocompletion({
        activateOnTyping: true,
        addToOptions: h.mdi ? [mdiIconAddon] : [],
        icons: true,
      }),
      Prec.high(keymap.of([{ key: "Tab", run: acceptCompletion }, ...completionKeymap])),
    );
  }

  exts.push(keymap.of([indentWithTab]));
  if (opts.wrap !== false) exts.push(EditorView.lineWrapping);
  return exts;
}
