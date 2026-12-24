"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import type { Snippet } from "@/lib/types";
import { useData } from "./DataProvider";

/** Reads [id] from the URL and passes the matching snippet to children. */
export function WithSnippet({ render }: { render: (s: Snippet) => ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { snippets, loaded } = useData();
  if (!loaded) return <p className="py-16 text-center text-mute">กำลังโหลด…</p>;
  const s = snippets.find((x) => x.id === id);
  if (!s)
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-mute">ไม่พบโค้ดนี้ในคลัง</p>
        <Link href="/library">กลับไปคลังโค้ด</Link>
      </div>
    );
  return <>{render(s)}</>;
}
