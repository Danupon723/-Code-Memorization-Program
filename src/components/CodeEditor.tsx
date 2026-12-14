"use client";

import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import type { Extension } from "@codemirror/state";
import "@mdi/font/css/materialdesignicons.min.css";
import type { LangId } from "@/lib/languages";
import type { HelperSettings } from "@/lib/types";
import { buildExtensions } from "@/lib/editor/extensions";
import { appHighlight, appTheme } from "@/lib/editor/theme";

export function CodeEditor({
  value,
  onChange,
  lang,
  helpers,
  minHeight = "320px",
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: LangId;
  helpers?: HelperSettings;
  minHeight?: string;
  label: string;
}) {
  const [exts, setExts] = useState<Extension[]>([]);
  const key = JSON.stringify(helpers ?? {});

  useEffect(() => {
    let cancelled = false;
    buildExtensions(lang, helpers).then((e) => {
      if (!cancelled) setExts(e);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, key]);

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={[appTheme, appHighlight, ...exts]}
      theme="none"
      indentWithTab={false}
      minHeight={minHeight}
      aria-label={label}
      basicSetup={{
        closeBrackets: false,
        autocompletion: false,
        tabSize: 4,
        foldGutter: false,
        highlightActiveLine: true,
        defaultKeymap: true,
        completionKeymap: false,
        closeBracketsKeymap: false,
        syntaxHighlighting: false,
      }}
      className="overflow-hidden rounded-[12px] border border-line focus-within:border-acc"
    />
  );
}
