"use client";

import { useState, type ReactNode } from "react";
import { LESSONS } from "@/lib/lessons/content";
import { isLineDone, type Run } from "@/lib/lessons/engine";

/** `done(n)`: the 0-based code line n has been typed. */
type Preview = (p: { done: (line: number) => boolean }) => ReactNode;

const Value = ({ children }: { children: ReactNode }) => <span className="ty-drop font-mono text-[13px] text-mute">{children}</span>;
const Stack = ({ children }: { children: ReactNode }) => <div className="flex flex-col items-center gap-3">{children}</div>;

// Browser and Vuetify looks are literal on purpose: they show the lesson's result, not this app's theme.
const BROWSER = "font-[Arial,sans-serif] text-base text-black";
const FIELD = `ty-drop h-11 rounded-[2px] border border-[#767676] bg-white px-2.5 ${BROWSER}`;
const VBTN = "ty-drop inline-flex h-9 items-center justify-center rounded-[4px] px-4 text-sm font-medium tracking-wider";
const VCELL = "ty-drop min-w-0 border border-[#1867C0] bg-[#E3EEF9] p-3 text-center text-[#0F4C8F]";

function Counter({ done }: { done: (n: number) => boolean }) {
  const [count, setCount] = useState(0);
  return (
    <Stack>
      {done(2) && <Value>count = {count}</Value>}
      {done(6) && (
        <button
          type="button"
          aria-label="เพิ่มค่า count"
          onClick={() => setCount(count + 1)}
          className={`ty-drop h-11 min-w-[88px] rounded-[3px] border border-[#767676] bg-[#efefef] active:bg-[#ddd] ${BROWSER}`}
        >
          {done(7) && <span className="ty-drop inline-block">{count}</span>}
        </button>
      )}
    </Stack>
  );
}

function NameField({ done }: { done: (n: number) => boolean }) {
  const [name, setName] = useState("");
  return (
    <Stack>
      {done(2) && <Value>name = &apos;{name}&apos;</Value>}
      {done(6) && <input aria-label="ช่องกรอก name" value={name} onChange={(e) => setName(e.target.value)} className={`w-[200px] ${FIELD}`} />}
      {done(7) && name && <p className="ty-drop m-0 font-[Arial,sans-serif]">Hi {name}</p>}
    </Stack>
  );
}

function Total({ done }: { done: (n: number) => boolean }) {
  const [qty, setQty] = useState("2");
  return (
    <Stack>
      {done(2) && <Value>qty = {qty || "''"}</Value>}
      {done(5) && <Value>total = {Number(qty)} × 45</Value>}
      {done(9) && <input type="number" aria-label="จำนวน qty" value={qty} onChange={(e) => setQty(e.target.value)} className={`w-[120px] ${FIELD}`} />}
      {done(10) && <b className="ty-drop font-[Arial,sans-serif] text-2xl">{Number(qty) * 45}</b>}
    </Stack>
  );
}

const PREVIEWS: Record<string, { from: number; Show: Preview }> = {
  vue1: { from: 2, Show: Counter },
  vue2: { from: 2, Show: NameField },
  vue3: {
    from: 1,
    Show: ({ done }) => (
      <div className="flex flex-col gap-3">
        <Value>langs มี 3 รายการ</Value>
        {done(7) && (
          <ul className="m-0 list-disc pl-6 font-[Arial,sans-serif] leading-[1.8]">
            {["Vue", "Vuetify", "JS"].map((l, i) => (
              <li key={l} className="ty-drop" style={{ animationDelay: `${i * 90}ms` }}>
                {l}
              </li>
            ))}
          </ul>
        )}
      </div>
    ),
  },
  vue4: { from: 2, Show: Total },
  vtf1: {
    from: 0,
    Show: ({ done }) => (
      <div className="flex flex-wrap items-center justify-center gap-3.5">
        <button type="button" className={`${VBTN} bg-[#1867C0] text-white`}>
          Save
        </button>
        {done(1) && (
          <button type="button" className={`${VBTN} border border-current`}>
            Edit
          </button>
        )}
        {done(3) && (
          <button
            type="button"
            aria-label="ถูกใจ"
            className="ty-drop grid h-12 w-12 place-items-center rounded-full transition-colors duration-300"
            style={{ background: done(4) ? "#E91E63" : "#8a8a8a" }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
              <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z" />
            </svg>
          </button>
        )}
      </div>
    ),
  },
  vtf2: {
    from: 0,
    Show: ({ done }) => (
      <div className="ty-drop min-h-[60px] w-full max-w-[280px] rounded-[4px] border border-[#e0e0e0] bg-white p-4 text-[#212121]">
        {done(1) && <div className="ty-drop px-4 py-2 text-xl font-medium">Mali Cafe</div>}
        {done(2) && <div className="ty-drop px-4 pb-4 text-sm text-[#5f5f5f]">Open 8:00</div>}
        {done(4) && (
          <div className="p-2">
            <button type="button" className={`${VBTN} text-[#1867C0]`}>
              Book
            </button>
          </div>
        )}
      </div>
    ),
  },
  vtf3: {
    from: 1,
    Show: ({ done }) => (
      <div className="flex w-full max-w-[300px] flex-col gap-3.5">
        <div className="ty-drop flex h-14 items-center gap-3 rounded-t-[4px] border-b border-[#8a8a8a] bg-[#f0f0f0] px-3 text-[#5f5f5f]">
          {done(4) && (
            <svg className="ty-drop shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20,8L12,13L4,8V6L12,11L20,6M20,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V6C22,4.89 21.1,4 20,4Z" />
            </svg>
          )}
          {done(3) && <span className="ty-drop">Email</span>}
        </div>
        {done(6) && (
          <label className="ty-drop flex min-h-11 items-center gap-3">
            <input type="checkbox" className="h-[18px] w-[18px] accent-[#1867C0]" />
            Remember me
          </label>
        )}
        {done(7) && (
          <button type="button" className={`${VBTN} w-full bg-[#1867C0] text-white`}>
            Login
          </button>
        )}
      </div>
    ),
  },
  vtf4: {
    from: 2,
    Show: ({ done }) => (
      <div className="flex w-full flex-col gap-2.5">
        <div className="flex gap-2.5">
          <div className={`${VCELL} flex-[8_1_0]`}>Main</div>
          {done(3) && <div className={`${VCELL} flex-[4_1_0]`}>Side</div>}
        </div>
        {done(7) && (
          <div className="flex gap-2.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className={`${VCELL} flex-1`} style={{ animationDelay: `${(n - 1) * 90}ms` }}>
                {n}
              </div>
            ))}
          </div>
        )}
      </div>
    ),
  },
};

/** What the typed code does so far: traced values for JavaScript, the rendered page for Vue and Vuetify. */
export function LessonPreview({ run }: { run: Run }) {
  const done = (line: number) => isLineDone(run, line);
  const { steps } = LESSONS[run.id];
  const preview = PREVIEWS[run.id];
  const shown = steps?.filter(([after]) => done(after)) ?? [];

  if (preview ? !done(preview.from) : shown.length === 0)
    return <p className="m-0 max-w-[26ch] text-center text-[15px] text-balance text-mute">พิมพ์ไปทีละบรรทัด แล้วผลลัพธ์จะค่อยๆ ประกอบขึ้นตรงนี้</p>;
  if (preview) return <preview.Show done={done} />;
  return (
    <div className="flex w-full flex-col gap-3.5">
      {shown.map(([after, label, values, output]) => (
        <div key={after} className="ty-drop flex flex-col gap-1">
          <span className="font-mono text-[13px] text-mute">{label}</span>
          <div className="flex flex-wrap gap-1.5">
            {values.map((v, i) => (
              <span key={i} className={`rounded-[2px] border border-ink px-3 py-1.5 font-mono text-[15px] ${output ? "bg-code text-codetext" : "bg-bg"}`}>
                {v}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
