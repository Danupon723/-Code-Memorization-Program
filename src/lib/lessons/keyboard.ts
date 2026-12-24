export interface Key {
  id: string;
  /** what the key types without and with Shift */
  base: string;
  shift?: string;
  label: string;
  wide?: "space" | "wide";
}

const char = (base: string, shift: string): Key => ({ id: base, base, shift, label: base });
const letters = (s: string): Key[] => [...s].map((c) => ({ id: c, base: c, shift: c.toUpperCase(), label: c.toUpperCase() }));
const wide = (id: string, base: string, label: string): Key => ({ id, base, label, wide: "wide" });

export const KEY_ROWS: Key[][] = [
  ["`~", "1!", "2@", "3#", "4$", "5%", "6^", "7&", "8*", "9(", "0)", "-_", "=+"].map((k) => char(k[0], k[1])),
  [wide("tab", "", "Tab"), ...letters("qwertyuiop"), char("[", "{"), char("]", "}"), char("\\", "|")],
  [...letters("asdfghjkl"), char(";", ":"), char("'", '"'), wide("enter", "\n", "Enter")],
  [wide("shift-left", "", "Shift"), ...letters("zxcvbnm"), char(",", "<"), char(".", ">"), char("/", "?"), wide("shift-right", "", "Shift")],
  [{ id: "space", base: " ", label: "", wide: "space" }],
];

const FINGERS: [string, string][] = [
  ["`1qaz", "นิ้วก้อยซ้าย"],
  ["2wsx", "นิ้วนางซ้าย"],
  ["3edc", "นิ้วกลางซ้าย"],
  ["45rtfgvb", "นิ้วชี้ซ้าย"],
  ["67yuhjnm", "นิ้วชี้ขวา"],
  ["8ik,", "นิ้วกลางขวา"],
  ["9ol.", "นิ้วนางขวา"],
  ["0-=p[]\\;'/\n", "นิ้วก้อยขวา"],
  [" ", "นิ้วโป้ง"],
];

export interface KeyHint {
  key: Key;
  /** the Shift key to hold (the one under the other hand), if any */
  shiftId: "shift-left" | "shift-right" | null;
  finger: string;
}

export function keyFor(ch: string): KeyHint | null {
  if (!ch) return null;
  for (const row of KEY_ROWS)
    for (const key of row) {
      if (key.base !== ch && key.shift !== ch) continue;
      const finger = FINGERS.find(([keys]) => keys.includes(key.base))![1];
      const shifted = key.base !== ch;
      return { key, finger, shiftId: shifted ? (finger.includes("ซ้าย") ? "shift-right" : "shift-left") : null };
    }
  return null;
}
