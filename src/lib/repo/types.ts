import type { LangId } from "../languages";
import type { LanguageDoc, Session, Settings, Snippet, SnippetInput } from "../types";

export type Unsubscribe = () => void;

/** Storage backend: Firestore when signed in, localStorage otherwise. */
export interface Repo {
  kind: "local" | "firestore";
  subscribeSnippets(cb: (items: Snippet[]) => void): Unsubscribe;
  subscribeLanguages(cb: (items: LanguageDoc[]) => void): Unsubscribe;
  subscribeSettings(cb: (s: Settings) => void): Unsubscribe;
  createSnippet(input: SnippetInput): Promise<string>;
  updateSnippet(id: string, patch: Partial<Snippet>): Promise<void>;
  deleteSnippet(id: string): Promise<void>;
  saveLanguage(id: LangId, patch: Partial<Omit<LanguageDoc, "id">>): Promise<void>;
  saveSettings(patch: Partial<Settings>): Promise<void>;
  addSession(s: Session): Promise<void>;
}

export const DEFAULT_SETTINGS: Settings = {
  stopOnError: true,
  practiceHelpers: true,
  showKeyboard: true,
  typingSound: false,
  lessons: {},
};

export function newSnippet(input: SnippetInput, id: string, now: number): Snippet {
  return {
    id,
    favorite: false,
    mastery: 0,
    bestWpm: 0,
    bestAccuracy: 0,
    practiceCount: 0,
    lastPracticedAt: null,
    createdAt: now,
    updatedAt: now,
    ...input,
  };
}
