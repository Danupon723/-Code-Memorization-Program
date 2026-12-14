import { notFound } from "next/navigation";
import { isLangId, LANG_IDS } from "@/lib/languages";
import { LanguageSummary } from "@/components/LanguageSummary";

export function generateStaticParams() {
  return LANG_IDS.map((lang) => ({ lang }));
}

export default async function LanguagePage({ params }: PageProps<"/languages/[lang]">) {
  const { lang } = await params;
  if (!isLangId(lang)) notFound();
  return <LanguageSummary key={lang} lang={lang} />;
}
