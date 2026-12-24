import { notFound } from "next/navigation";
import { CategoryView } from "@/components/lessons/CategoryView";
import { isLessonLang, LESSON_LANG_IDS } from "@/lib/lessons/content";

export function generateStaticParams() {
  return LESSON_LANG_IDS.map((lang) => ({ lang }));
}

export default async function CategoryPage({ params }: PageProps<"/learn/[lang]">) {
  const { lang } = await params;
  if (!isLessonLang(lang)) notFound();
  return <CategoryView lang={lang} />;
}
