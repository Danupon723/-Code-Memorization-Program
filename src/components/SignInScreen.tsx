"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useData } from "./DataProvider";
import { IconGoogle } from "./icons";

export function SignInScreen() {
  const { signInWithGoogle, continueAsGuest } = useData();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const google = async () => {
    setBusy(true);
    setErr("");
    try {
      await signInWithGoogle();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      setErr(
        code === "auth/unauthorized-domain"
          ? "โดเมนนี้ยังไม่ได้เพิ่มใน Firebase Authentication › Settings › Authorized domains"
          : code === "auth/operation-not-allowed"
            ? "ยังไม่ได้เปิด Google sign-in ใน Firebase Console"
            : "เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto mt-10 max-w-md rounded-[6px] border border-line bg-panel p-8 text-center"
    >
      <h1 className="mb-2 text-[28px] font-bold leading-tight">เข้าสู่ระบบ CodeMemo</h1>
      <p className="mb-6 text-mute">เข้าสู่ระบบเพื่อเก็บโค้ดและผลการฝึกไว้ในบัญชี ใช้ได้ทุกเครื่อง</p>
      <button
        onClick={google}
        disabled={busy}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-[2px] border border-line bg-bg font-semibold text-ink hover:border-ink disabled:opacity-60"
      >
        <IconGoogle size={20} />
        {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบด้วย Google"}
      </button>
      {err && (
        <p role="alert" className="mt-3 text-sm text-bad">
          {err}
        </p>
      )}
      <button onClick={continueAsGuest} className="mt-5 text-sm text-mute underline hover:text-ink">
        ลองใช้ก่อนโดยไม่ล็อกอิน (เก็บข้อมูลในเบราว์เซอร์นี้)
      </button>
    </motion.section>
  );
}
