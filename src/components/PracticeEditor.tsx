"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import type { Extension } from "@codemirror/state";
import "@mdi/font/css/materialdesignicons.min.css";
import type { LangId } from "@/lib/languages";
import { ALL_HELPERS } from "@/lib/helpers";
import type { HelperSettings } from "@/lib/types";
import { buildExtensions } from "@/lib/editor/extensions";
import { detectIndent, practiceExtensions, targetWordsSource, type PracticeEdit } from "@/lib/editor/practice";
import { appHighlight, appTheme } from "@/lib/editor/theme";

export interface PracticeChange {
  doc: string;
  head: number;
  line: number;
}

const ALL_OFF: HelperSettings = Object.fromEntries(ALL_HELPERS.map((h) => [h, false]));

export function PracticeEditor({
  target,
  lang,
  helperSettings,
  stopOnError,
  helpers,
  onEdit,
  onChange,
  onFocusChange,
}: {
  target: string;
  lang: LangId;
  helperSettings: HelperSettings | undefined;
  stopOnError: boolean;
  helpers: boolean;
  onEdit: (info: PracticeEdit) => void;
  onChange: (c: PracticeChange) => void;
  onFocusChange: (f: boolean) => void;
}) {
  const ref = useRef<ReactCodeMirrorRef>(null);
  const hooks = useRef({ onEdit, onChange });
  useEffect(() => {
    hooks.current = { onEdit, onChange };
  });
  const [exts, setExts] = useState<Extension[] | null>(null);
  const settingsKey = JSON.stringify(helperSettings ?? {});

  const practice = useMemo(
    () =>
      practiceExtensions(target, { stopOnError, helpers }, { onEdit }),
    [target, stopOnError, helpers, onEdit],
  );

  useEffect(() => {
    let cancelled = false;
    buildExtensions(lang, helpers ? helperSettings : ALL_OFF, {
      indent: detectIndent(target),
      extraSources: helpers ? [targetWordsSource(target)] : [],
      wrap: false,
    }).then((e) => {
      if (!cancelled) setExts(e);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, settingsKey, helpers, target]);

  useEffect(() => {
    if (exts) setTimeout(() => ref.current?.view?.focus(), 30);
  }, [exts]);

  if (!exts) return <div className="h-[420px]" />;

  return (
    <CodeMirror
      ref={ref}
      onCreateEditor={(view) => {
        // test hook: lets automated browser tests read the editor state
        if (typeof window !== "undefined" && window.location.search.includes("cmdebug")) {
          (window as unknown as { __cm?: unknown }).__cm = view;
        }
      }}
      value=""
      autoFocus
      theme="none"
      indentWithTab={false}
      extensions={[appTheme, appHighlight, ...exts, ...practice]}
      onUpdate={(u) => {
        if (u.focusChanged) onFocusChange(u.view.hasFocus);
        if (u.docChanged || u.selectionSet) {
          const head = u.state.selection.main.head;
          hooks.current.onChange({ doc: u.state.doc.toString(), head, line: u.state.doc.lineAt(head).number - 1 });
        }
      }}
      basicSetup={{
        closeBrackets: false,
        autocompletion: false,
        foldGutter: false,
        // it would shift a line away from the target while typing, e.g. at "</"
        indentOnInput: false,
        highlightActiveLine: true,
        defaultKeymap: true,
        completionKeymap: false,
        closeBracketsKeymap: false,
        syntaxHighlighting: false,
        searchKeymap: false,
      }}
      spellCheck={false}
      aria-label="พิมพ์โค้ดตามเงา"
      className="practice-editor text-[15px] sm:text-base"
      maxHeight="60vh"
    />
  );
}
