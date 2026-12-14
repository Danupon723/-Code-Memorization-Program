import type { ReactNode } from "react";
import { langMeta } from "@/lib/languages";

export function LangDot({ lang, size = 10 }: { lang: string; size?: number }) {
  const c = langMeta(lang).color;
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: c, boxShadow: `0 0 10px ${c}` }}
    />
  );
}

export function ProgressBar({ value, delay = 0 }: { value: number; delay?: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-chip">
      <div
        className="h-full origin-left rounded-full bg-gradient-to-r from-acc to-acc2"
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          animation: `cm-grow 1.1s cubic-bezier(.2,.8,.2,1) ${delay}ms both`,
        }}
      />
      <style>{`@keyframes cm-grow{from{transform:scaleX(0)}}`}</style>
    </div>
  );
}

export function Pill({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition ${
        on ? "border-acc bg-acc text-onacc" : "bg-chip text-ink hover:border-acc"
      }`}
    >
      {children}
    </button>
  );
}

export function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors ${on ? "bg-acc" : "bg-ghost"}`}
    >
      <span
        className="absolute top-[3px] h-4 w-4 rounded-full bg-white transition-[left]"
        style={{ left: on ? 19 : 3 }}
      />
    </button>
  );
}

export function MasteryRing({ value, size = 120, color = "var(--acc)" }: { value: number; size?: number; color?: string }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`ระดับความจำ ${value}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--chip)" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        opacity={value > 0 ? 1 : 0}
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(value / 100) * c} ${c}`}
        transform="rotate(-90 60 60)"
        style={{ transition: "stroke-dasharray .8s ease" }}
      />
      <text x="60" y="66" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--ink)" fontFamily="var(--font-code)">
        {value}%
      </text>
    </svg>
  );
}

export const DIFF_LABEL = { easy: "ง่าย", medium: "กลาง", hard: "ยาก" } as const;
