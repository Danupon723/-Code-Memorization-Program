import { notFound } from "next/navigation";
import { LessonView } from "@/components/lessons/LessonView";
import { isLessonLang, LESSON_LANG_IDS, LESSON_LANGS } from "@/lib/lessons/content";

export function generateStaticParams() {
  return LESSON_LANG_IDS.flatMap((lang) => LESSON_LANGS[lang].lessons.map((lesson) => ({ lang, lesson })));
}

export default async function LessonPage({ params }: PageProps<"/learn/[lang]/[lesson]">) {
  const { lang, lesson } = await params;
  if (!isLessonLang(lang) || !LESSON_LANGS[lang].lessons.includes(lesson)) notFound();
  return <LessonView key={lesson} id={lesson} />;
}
