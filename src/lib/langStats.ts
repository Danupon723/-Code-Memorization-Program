import type { LangId } from "./languages";
import { LANGUAGES } from "./languages";
import type { Concept, LanguageDoc, Snippet } from "./types";

export function conceptsFor(lang: LangId, doc: LanguageDoc | undefined): Concept[] {
  return doc?.concepts ?? LANGUAGES[lang].concepts.map((name) => ({ name, done: false }));
}

export function langStats(lang: LangId, snippets: Snippet[], doc: LanguageDoc | undefined) {
  const mine = snippets.filter((s) => s.language === lang);
  const concepts = conceptsFor(lang, doc);
  const doneCount = concepts.filter((c) => c.done).length;
  return {
    snippets: [...mine].sort((a, b) => a.mastery - b.mastery),
    count: mine.length,
    mastery: mine.length ? Math.round(mine.reduce((a, s) => a + s.mastery, 0) / mine.length) : 0,
    bestWpm: mine.reduce((a, s) => Math.max(a, s.bestWpm), 0),
    concepts,
    doneCount,
    conceptPct: concepts.length ? Math.round((doneCount / concepts.length) * 100) : 0,
  };
}
