"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const MESSAGES: Record<string, string> = {
  "permission-denied": "บันทึกขึ้นคลาวด์ไม่ได้: กฎ Firestore ไม่อนุญาต (ตรวจ Firestore rules)",
  "not-found": "ยังไม่ได้สร้าง Firestore database ใน Firebase Console",
  unavailable: "ออฟไลน์อยู่ ข้อมูลจะซิงก์เมื่อกลับมาออนไลน์",
  "failed-precondition": "Firestore ยังไม่พร้อม (ตรวจว่าสร้าง database แล้ว)",
  unauthenticated: "หมดเวลาเข้าสู่ระบบ ลองออกแล้วเข้าใหม่",
};

/** Shows cloud (Firestore) errors reported by the repo. */
export function CloudErrorToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const on = (e: Event) => {
      const code = String((e as CustomEvent).detail ?? "");
      setMsg(MESSAGES[code] ?? `ซิงก์ข้อมูลกับคลาวด์ไม่สำเร็จ (${code})`);
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 8000);
    };
    window.addEventListener("codememo:cloud-error", on);
    return () => {
      window.removeEventListener("codememo:cloud-error", on);
      clearTimeout(t);
    };
  }, []);
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: 16, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 16, x: "-50%" }}
          className="fixed bottom-4 left-1/2 z-[60] flex w-[min(520px,92vw)] items-start gap-3 rounded-[12px] border border-bad bg-panel px-4 py-3 text-sm text-ink shadow-lg"
        >
          <span className="flex-1">{msg}</span>
          <button onClick={() => setMsg(null)} aria-label="ปิด" className="text-mute hover:text-ink">
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
