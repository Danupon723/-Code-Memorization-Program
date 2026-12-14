import { LANGUAGES, type LangId } from "./languages";
import type { HelperId, HelperSettings } from "./types";

export const ALL_HELPERS: HelperId[] = [
  "closeBrackets",
  "autocomplete",
  "autoCloseTag",
  "autoRenameTag",
  "emmet",
  "vueDirectives",
  "vuetify",
  "mdi",
  "sqlUpper",
];

/** Which helpers are on for a language (unsupported ones are always off). */
export function resolveHelpers(lang: LangId, saved: HelperSettings | undefined): Record<HelperId, boolean> {
  const supported = new Set(LANGUAGES[lang].helpers);
  const out = {} as Record<HelperId, boolean>;
  for (const id of ALL_HELPERS) out[id] = supported.has(id) && (saved?.[id] ?? true);
  return out;
}
