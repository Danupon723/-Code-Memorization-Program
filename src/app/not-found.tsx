import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-16 text-center">
      <p className="font-mono text-5xl font-bold text-acc">404</p>
      <h1 className="mt-3 text-2xl font-bold">ไม่พบหน้านี้</h1>
      <p className="mt-2 text-mute">ลิงก์อาจผิด หรือหน้านี้ถูกลบไปแล้ว</p>
      <Link
        href="/library"
        className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-acc px-5 font-semibold text-onacc no-underline"
      >
        กลับไปคลังโค้ด
      </Link>
    </section>
  );
}
