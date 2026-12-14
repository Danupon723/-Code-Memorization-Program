import { Suspense } from "react";
import { EditRoute } from "@/components/routes";

export default function Page() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-mute">กำลังโหลด…</p>}>
      <EditRoute />
    </Suspense>
  );
}
