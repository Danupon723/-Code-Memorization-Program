"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Level } from "@/lib/lessons/content";
import { completeWord, startRun, typeText, type Run } from "@/lib/lessons/engine";
import { playKey } from "@/lib/sound";

/** State of one typing attempt. `onFinish` runs once, in the key press that ends it. */
export function useRun(id: string, { sound = false, onFinish }: { sound?: boolean; onFinish?: (r: Run) => void } = {}) {
  const [run, setRun] = useState(() => startRun(id, 0));
  // several keys can arrive before React renders, so handlers read the latest run from here
  const latest = useRef(run);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const apply = useCallback((next: Run) => {
    latest.current = next;
    setRun(next);
  }, []);

  const step = (next: Run) => {
    const before = latest.current;
    if (next === before) return;
    apply(next);
    if (sound) playKey(!next.rejected, next.combo);
    if (before.finishedAt === null && next.finishedAt !== null) onFinish?.(next);
  };

  const focus = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  return {
    run,
    inputRef,
    focus,
    type: (text: string) => step(typeText(latest.current, text, Date.now())),
    help: () => step(completeWord(latest.current, Date.now())),
    restart: useCallback(
      (level: Level = latest.current.level) => {
        apply(startRun(id, level));
        focus();
      },
      [id, apply, focus],
    ),
  };
}

/** The current time, refreshed every second while `on`. */
export function useClock(on: boolean): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!on) return;
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [on]);
  return now;
}
