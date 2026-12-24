export function LevelMarks({ passed }: { passed: number }) {
  return (
    <span className="inline-flex shrink-0 gap-[3px]" role="img" aria-label={`ผ่าน ${passed} จาก 3 ระดับ`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`h-3.5 w-3.5 rounded-[2px] border ${i < passed ? "border-ink bg-acc" : "border-ghost"}`} />
      ))}
    </span>
  );
}

export function LangBadge({ children, large }: { children: string; large?: boolean }) {
  return (
    <span className={`rounded-[2px] bg-ink font-mono font-semibold text-bg ${large ? "px-2.5 py-0.5 text-base" : "px-[7px] text-[13px] leading-6"}`}>
      {children}
    </span>
  );
}
