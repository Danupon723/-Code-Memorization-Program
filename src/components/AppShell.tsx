"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { useData } from "./DataProvider";
import { IconBook, IconMoon, IconPlus, IconSun } from "./icons";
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
      className="grid h-11 w-11 place-items-center rounded-[10px] border border-line bg-panel text-ink hover:border-acc"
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
        <button onClick={() => void signOut()} className="h-11 rounded-[10px] px-3 text-sm text-mute hover:text-ink">
          ออกจากระบบ
        </button>
      </div>
    );
  }
  return (
    <button onClick={() => void signOut()} className="h-11 rounded-[10px] px-3 text-sm text-mute hover:text-ink">
      เข้าสู่ระบบ
    </button>
  );
}

const NAV = [
  { href: "/", label: "คลังโค้ด", match: (p: string) => p === "/" || p.startsWith("/practice") || p.startsWith("/snippets") },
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
            className={`flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium no-underline ${
              on ? "bg-chip text-ink" : "text-mute hover:text-ink"
            }`}
          >
            {n.href === "/languages" && <IconBook size={16} />}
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
    <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-5 sm:px-6">
      <header className="mb-7 flex flex-wrap items-center gap-3 border-b border-line pb-5 sm:gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-ink no-underline">
          <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-acc font-mono text-[15px] font-semibold text-onacc">
            &lt;/&gt;
          </span>
          <span className="text-[22px] font-bold tracking-tight">
            Code<span className="text-acc">Memo</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1" aria-label="เมนูหลัก">
          <Suspense fallback={<NavLinks path={null} />}>
            <CurrentNav />
          </Suspense>
        </nav>
        <div className="flex-1" />
        {repo?.kind === "local" && (
          <span className="hidden rounded-full bg-chip px-3 py-1 text-xs text-mute md:inline" title="ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น">
            เก็บในเครื่องนี้
          </span>
        )}
        <UserMenu />
        <ThemeToggle />
        <Link
          href="/add"
          className="flex h-11 items-center gap-1.5 rounded-[10px] bg-acc px-4 font-semibold text-onacc no-underline hover:brightness-110"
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
