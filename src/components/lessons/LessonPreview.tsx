"use client";

import { useEffect, useState, type ReactNode } from "react";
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

type Shown = { done: (n: number) => boolean };
const HTMLBTN = `ty-drop h-11 min-w-[88px] rounded-[3px] border border-[#767676] bg-[#efefef] px-3 active:bg-[#ddd] disabled:text-[#8a8a8a] ${BROWSER}`;
const TEXT = "ty-drop m-0 font-[Arial,sans-serif]";
const VSHEET = "ty-drop w-full max-w-[300px] rounded-[4px] border border-[#e0e0e0] bg-white text-[#212121]";

function Toggle({ done }: Shown) {
  const [open, setOpen] = useState(false);
  return (
    <Stack>
      {done(2) && <Value>open = {String(open)}</Value>}
      {done(6) && (
        <button type="button" onClick={() => setOpen(!open)} className={HTMLBTN}>
          Menu
        </button>
      )}
      {done(7) && open && <p className={TEXT}>Tea, Coffee</p>}
      {done(8) && !open && <p className={TEXT}>Closed</p>}
    </Stack>
  );
}

function Agree({ done }: Shown) {
  const [agree, setAgree] = useState(false);
  return (
    <Stack>
      {done(2) && <Value>agree = {String(agree)}</Value>}
      <div className="flex items-center gap-3">
        {done(6) && (
          <input type="checkbox" aria-label="ช่องติ๊ก agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="ty-drop h-6 w-6" />
        )}
        {done(7) && (
          <button type="button" disabled={!agree} className={HTMLBTN}>
            Send
          </button>
        )}
      </div>
    </Stack>
  );
}

function Todos({ done }: Shown) {
  const [draft, setDraft] = useState("");
  const [todos, setTodos] = useState<string[]>([]);
  return (
    <Stack>
      {done(3) && <Value>todos มี {todos.length} รายการ</Value>}
      {done(12) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setTodos([...todos, draft]);
            setDraft("");
          }}
        >
          <input aria-label="ช่องกรอก draft" value={draft} onChange={(e) => setDraft(e.target.value)} className={`w-[200px] ${FIELD}`} />
        </form>
      )}
      {done(14) &&
        todos.map((t, i) => (
          <p key={i} className={TEXT}>
            {t}
          </p>
        ))}
    </Stack>
  );
}

function Watcher({ done }: Shown) {
  const [size, setSize] = useState(1);
  return (
    <Stack>
      {done(2) && <Value>size = {size}</Value>}
      {done(10) && (
        <button type="button" aria-label="เพิ่มค่า size" onClick={() => setSize(size + 1)} className={HTMLBTN}>
          {size}
        </button>
      )}
      {done(11) && size > 1 && (
        <p key={size} className={TEXT}>
          {size - 1} to {size}
        </p>
      )}
    </Stack>
  );
}

function Loader({ done }: Shown) {
  const [loaded, setLoaded] = useState(false);
  const ready = done(14);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setLoaded(true), 1200);
    return () => clearTimeout(t);
  }, [ready]);
  return (
    <Stack>
      <Value>users มี {loaded ? 2 : 0} รายการ</Value>
      {done(10) && !loaded && <p className={TEXT}>Loading</p>}
      {loaded &&
        ["Mali", "Ton"].map((n) => (
          <p key={n} className={TEXT}>
            {n}
          </p>
        ))}
    </Stack>
  );
}

function Child({ done }: Shown) {
  const [picks, setPicks] = useState(0);
  return (
    <Stack>
      <Value>แม่ส่ง name = &apos;Mali&apos;</Value>
      {done(6) && (
        <button type="button" onClick={() => setPicks(picks + 1)} className={HTMLBTN}>
          {done(7) && "Mali"}
        </button>
      )}
      {picks > 0 && <Value key={picks}>แม่ได้รับ pick {picks} ครั้ง</Value>}
    </Stack>
  );
}

function Options({ done }: Shown) {
  const [size, setSize] = useState("");
  const [iced, setIced] = useState(false);
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-4">
      <select
        aria-label="Size"
        value={size}
        onChange={(e) => setSize(e.target.value)}
        className="ty-drop h-14 w-full rounded-t-[4px] border-b border-[#8a8a8a] bg-[#f0f0f0] px-3 text-base text-[#212121]"
      >
        <option value="" disabled>
          Size
        </option>
        {["S", "M", "L"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {done(7) && (
        <button type="button" role="switch" aria-checked={iced} onClick={() => setIced(!iced)} className="ty-drop flex min-h-11 items-center gap-3">
          <span className="relative h-3.5 w-9 rounded-full" style={{ background: iced && done(8) ? "#8FB9E0" : "#a8a8a8" }}>
            <span
              className="absolute -top-[3px] h-5 w-5 rounded-full border border-[#8a8a8a] transition-[left] duration-200"
              style={{ left: iced ? 18 : -2, background: iced && done(8) ? "#1867C0" : "#fff" }}
            />
          </span>
          Iced
        </button>
      )}
    </div>
  );
}

function Confirm({ done }: Shown) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid min-h-[200px] w-full place-items-center">
      {open && done(7) ? (
        <div className="grid h-full w-full place-items-center rounded-[4px] bg-black/40 p-4">
          <div role="dialog" aria-label="Delete it?" className={`${VSHEET} p-2`}>
            <div className="px-4 py-2 text-xl font-medium">Delete it?</div>
            <button type="button" onClick={() => setOpen(false)} className={VBTN}>
              No
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={`${VBTN} border border-[#c4c4c4] bg-white text-[#212121]`}>
          Delete
        </button>
      )}
    </div>
  );
}

const DRINKS: [name: string, price: number][] = [
  ["Mocha", 60],
  ["Espresso", 45],
  ["Green tea", 50],
];

function DataTable({ done }: Shown) {
  const [sort, setSort] = useState<{ col: 0 | 1; up: boolean } | null>(null);
  const rows = sort ? [...DRINKS].sort((a, b) => (a[sort.col] < b[sort.col] ? -1 : 1) * (sort.up ? 1 : -1)) : DRINKS;
  return (
    <div className={VSHEET}>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            {(["Name", "Price"] as const).map((h, i) => {
              const col = i as 0 | 1;
              const on = sort?.col === col;
              return done(2 + i) ? (
                <th key={h} aria-sort={on ? (sort.up ? "ascending" : "descending") : undefined} className="border-b border-[#e0e0e0] font-medium">
                  <button type="button" onClick={() => setSort({ col, up: on ? !sort.up : true })} className="h-12 w-full px-4 text-left">
                    {h} {on && (sort.up ? "↑" : "↓")}
                  </button>
                </th>
              ) : null;
            })}
          </tr>
        </thead>
        {done(5) && (
          <tbody>
            {rows.map(([name, price]) => (
              <tr key={name}>
                <td className="h-11 border-b border-[#e0e0e0] px-4">{name}</td>
                <td className="border-b border-[#e0e0e0] px-4">{price}</td>
              </tr>
            ))}
          </tbody>
        )}
      </table>
      {done(6) && <div className="ty-drop px-4 py-3 text-right text-xs text-[#5f5f5f]">Items per page: 5 &nbsp; 1-3 of 3</div>}
    </div>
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
  vue5: { from: 2, Show: Toggle },
  vue6: { from: 2, Show: Agree },
  vue7: { from: 3, Show: Todos },
  vue8: { from: 2, Show: Watcher },
  vue9: { from: 2, Show: Loader },
  vue10: { from: 1, Show: Child },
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
  vtf5: {
    from: 2,
    Show: ({ done }) => (
      <div className={`${VSHEET} py-2`}>
        <div className="flex min-h-12 items-center gap-6 px-4 py-2">
          {done(4) && (
            <svg className="ty-drop shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="#5f5f5f" aria-hidden="true">
              <path d="M2,21H20V19H2M20,8H18V5H20M20,3H4V13A4,4 0 0,0 8,17H14A4,4 0 0,0 18,13V10H20A2,2 0 0,0 22,8V5C22,3.89 21.1,3 20,3Z" />
            </svg>
          )}
          <div>
            <div>Espresso</div>
            {done(3) && <div className="ty-drop text-sm text-[#5f5f5f]">45 baht</div>}
          </div>
        </div>
        {done(6) && <hr className="m-0 border-0 border-t border-[#d0d0d0]" />}
        {done(7) && <div className="ty-drop flex min-h-12 items-center px-4">Green tea</div>}
      </div>
    ),
  },
  vtf6: { from: 3, Show: Options },
  vtf7: { from: 0, Show: Confirm },
  vtf8: {
    from: 0,
    Show: ({ done }) => (
      <div className="flex w-full max-w-[300px] flex-col items-start gap-3">
        <div className="ty-drop flex w-full items-center gap-3 rounded-[4px] bg-[#2E7D32] p-4 text-lg text-white">
          <span aria-hidden="true">✓</span> Saved
        </div>
        {done(3) && (
          <div
            className="ty-drop flex w-full items-center gap-3 rounded-[4px] p-4 text-lg transition-colors duration-300"
            style={done(4) ? { background: "#F6E0E3", color: "#B00020" } : { background: "#B00020", color: "#fff" }}
          >
            <b aria-hidden="true">!</b> No internet
          </div>
        )}
        {done(6) && <span className="ty-drop rounded-full bg-[#DDEFDE] px-3 py-1 text-sm text-[#1B5E20]">Open</span>}
      </div>
    ),
  },
  vtf9: {
    from: 1,
    Show: ({ done }) => (
      <div className={`${VSHEET} overflow-hidden`}>
        <div className="flex h-14 items-center justify-between bg-[#1867C0] px-4 text-lg text-white">
          Mali Cafe
          {done(2) && (
            <svg className="ty-drop" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17,18C15.89,18 15,18.89 15,20A2,2 0 0,0 17,22A2,2 0 0,0 19,20C19,18.89 18.1,18 17,18M1,2V4H3L6.6,11.59L5.24,14.04C5.09,14.32 5,14.65 5,15A2,2 0 0,0 7,17H19V15H7.42A0.25,0.25 0 0,1 7.17,14.75C7.17,14.7 7.18,14.66 7.2,14.63L8.1,13H15.55C16.3,13 16.96,12.58 17.3,11.97L20.88,5.5C20.95,5.34 21,5.17 21,5A1,1 0 0,0 20,4H5.21L4.27,2M7,18C5.89,18 5,18.89 5,20A2,2 0 0,0 7,22A2,2 0 0,0 9,20C9,18.89 8.1,18 7,18Z" />
            </svg>
          )}
        </div>
        <div className="flex min-h-[150px]">
          {done(4) && <div className="ty-drop w-24 border-r border-[#e0e0e0] p-3">{done(5) && <span className="ty-drop">Menu</span>}</div>}
          {done(7) && <div className="ty-drop p-3">Hello</div>}
        </div>
      </div>
    ),
  },
  vtf10: { from: 2, Show: DataTable },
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
