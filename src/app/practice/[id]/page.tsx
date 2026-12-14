import { Suspense } from "react";
import { PracticeRoute } from "@/components/routes";

export default function Page() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-mute">กำลังโหลด…</p>}>
      <PracticeRoute />
    </Suspense>
  );
}
