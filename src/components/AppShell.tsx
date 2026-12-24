"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { useData } from "./DataProvider";
import { LESSON_LANG_IDS, LESSON_LANGS } from "@/lib/lessons/content";
import { IconMoon, IconPlus, IconSun } from "./icons";
import { SignInScreen } from "./SignInScreen";
import { CloudErrorToast } from "./CloudErrorToast";

function ThemeToggle() {
  const toggle = () => {
    const el = document.documentElement;
    const dark = !el.classList.contains("dark");
    el.classList.toggle("dark", dark);
    el.classList.toggle("light", !dark);
    localStorage.setItem("codememo:theme", dark ? "dark" : "light");
  };
  return (
    <button
      onClick={toggle}
      aria-label="สลับธีมมืดและสว่าง"
      className="grid h-11 w-11 place-items-center rounded-[2px] border border-line bg-panel text-ink hover:border-ink"
    >
      <IconSun className="hidden dark:block" />
      <IconMoon className="block dark:hidden" />
    </button>
  );
}

function UserMenu() {
  const { auth, firebaseEnabled, signOut } = useData();
  if (!firebaseEnabled) return null;
  if (auth.user) {
    const u = auth.user;
    return (
      <div className="flex items-center gap-2">
        {u.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={u.photoURL} alt="" className="h-9 w-9 rounded-full border border-line" referrerPolicy="no-referrer" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-chip font-semibold">
            {(u.displayName ?? u.email ?? "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <button onClick={() => void signOut()} className="h-11 rounded-[2px] px-3 text-sm text-mute hover:text-ink">
          ออกจากระบบ
        </button>
      </div>
    );
  }
  return (
    <button onClick={() => void signOut()} className="h-11 rounded-[2px] px-3 text-sm text-mute hover:text-ink">
      เข้าสู่ระบบ
    </button>
  );
}

const NAV = [
  ...LESSON_LANG_IDS.map((id) => ({
    href: `/learn/${id}`,
    label: LESSON_LANGS[id].name,
    match: (p: string) => p === `/learn/${id}` || p.startsWith(`/learn/${id}/`),
  })),
  { href: "/library", label: "คลังโค้ด", match: (p: string) => /^\/(library|practice|snippets|add)/.test(p) },
  { href: "/languages", label: "สรุปภาษา", match: (p: string) => p.startsWith("/languages") },
];

function NavLinks({ path }: { path: string | null }) {
  return (
    <>
      {NAV.map((n) => {
        const on = path !== null && n.match(path);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={`flex h-11 shrink-0 items-center border-b-[3px] px-2.5 text-[15px] no-underline ${
              on ? "border-acc font-semibold text-ink" : "border-transparent text-mute hover:text-ink"
            }`}
          >
            {n.label}
          </Link>
        );
      })}
    </>
  );
}

function CurrentNav() {
  return <NavLinks path={usePathname()} />;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { auth, firebaseEnabled, repo } = useData();
  const needSignIn = firebaseEnabled && auth.ready && !auth.user && !auth.guest;

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-12 pt-5 sm:px-6">
      <header className="mb-7 flex flex-wrap items-center gap-3 border-b border-line pb-3 sm:gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-ink no-underline">
          <span className="text-[22px] font-bold tracking-tight">
            Code<span className="bg-acc px-1 text-onacc">Memo</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 max-lg:order-last max-lg:w-full max-lg:overflow-x-auto max-lg:[scrollbar-width:none]" aria-label="เมนูหลัก">
          <Suspense fallback={<NavLinks path={null} />}>
            <CurrentNav />
          </Suspense>
        </nav>
        <div className="flex-1" />
        {repo?.kind === "local" && (
          <span className="hidden rounded-[2px] bg-chip px-3 py-1 text-xs text-mute xl:inline" title="ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น">
            เก็บในเครื่องนี้
          </span>
        )}
        <UserMenu />
        <ThemeToggle />
        <Link
          href="/add"
          className="flex h-11 items-center gap-1.5 rounded-[2px] border border-ink bg-panel px-4 font-medium text-ink no-underline hover:bg-chip"
        >
          <IconPlus />
          เพิ่มโค้ด
        </Link>
      </header>
      {!auth.ready ? (
        <p className="py-16 text-center text-mute">กำลังโหลด…</p>
      ) : needSignIn ? (
        <SignInScreen />
      ) : (
        children
      )}
      <CloudErrorToast />
    </div>
  );
}
