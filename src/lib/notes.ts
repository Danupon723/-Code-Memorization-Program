import type { LineNote } from "./types";

/**
 * Notes are written as plain text. A line that starts with "#3-5 text" or
 * "#3 text" is a note tied to those lines (1-based in the text, 0-based in
 * data). Every other line is part of the general Markdown note.
 */
export function parseNotes(raw: string): { noteMd: string; lineNotes: LineNote[] } {
  const lineNotes: LineNote[] = [];
  const general: string[] = [];
  for (const line of raw.split("\n")) {
    const m = line.match(/^#(\d+)(?:\s*-\s*(\d+))?\s+(.+)$/);
    if (m) {
      const a = Math.max(1, Number(m[1]));
      const b = Math.max(a, Number(m[2] ?? m[1]));
      lineNotes.push({ fromLine: a - 1, toLine: b - 1, text: m[3].trim() });
    } else {
      general.push(line);
    }
  }
  lineNotes.sort((x, y) => x.fromLine - y.fromLine);
  return { noteMd: general.join("\n").trim(), lineNotes };
}

export function formatNotes(noteMd: string, lineNotes: LineNote[]): string {
  const ln = lineNotes.map((n) =>
    n.fromLine === n.toLine
      ? `#${n.fromLine + 1} ${n.text}`
      : `#${n.fromLine + 1}-${n.toLine + 1} ${n.text}`,
  );
  return [noteMd.trim(), ...ln].filter(Boolean).join("\n");
}

export function rangeLabel(n: LineNote): string {
  return n.fromLine === n.toLine
    ? `บรรทัด ${n.fromLine + 1}`
    : `บรรทัด ${n.fromLine + 1}–${n.toLine + 1}`;
}
