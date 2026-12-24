import { KEY_ROWS, keyFor, type Key } from "@/lib/lessons/keyboard";

const GROW: Record<NonNullable<Key["wide"]>, string> = { wide: "1.9 1 0", space: "0 1 46%" };

/** On-screen keyboard that lights up the next key and presses the last one. */
export function KeyboardGuide({ want, lastKey, wrong, presses }: { want: string; lastKey: string; wrong: boolean; presses: number }) {
  const next = keyFor(want);
  const last = keyFor(lastKey);
  return (
    <div aria-hidden="true" className="mx-auto mt-3 flex max-w-[820px] flex-col gap-1.5">
      {KEY_ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-1.5">
          {row.map((k) => {
            const isNext = next !== null && (next.key === k || next.shiftId === k.id);
            const effect = last?.key === k ? `ty-${wrong ? "miss" : "hit"}-${presses % 2}` : "";
            return (
              <div
                key={k.id}
                className={`flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-[4px] border font-mono ${
                  isNext ? "border-ink bg-acc font-semibold text-onacc" : "border-line bg-panel"
                } ${k.wide ? "text-xs" : "text-sm"} ${effect}`}
                style={{ flex: k.wide ? GROW[k.wide] : "1 1 0" }}
              >
                {k.label}
                {k.shift && k.shift.toLowerCase() !== k.base && <span className={isNext ? "" : "text-mute"}>{k.shift}</span>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** "Next key: X, which finger" line above the keyboard. */
export function NextKeyHint({ want }: { want: string }) {
  const hint = keyFor(want);
  if (!hint) return null;
  const name = want === "\n" ? "Enter" : want === " " ? "Space" : want;
  return (
    <span>
      ปุ่มถัดไป{" "}
      <kbd className="rounded-[2px] border border-ink bg-acc px-2 py-px font-mono font-semibold text-onacc">{name}</kbd>{" "}
      <span className="text-mute">
        {hint.shiftId && "กด Shift ค้าง "}
        {hint.finger}
      </span>
    </span>
  );
}
