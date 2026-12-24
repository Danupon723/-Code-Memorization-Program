import type { LangId } from "./languages";

export type Difficulty = "easy" | "medium" | "hard";

export interface LineNote {
  /** 0-based first line */
  fromLine: number;
  /** 0-based last line (inclusive) */
  toLine: number;
  text: string;
}

export interface Snippet {
  id: string;
  title: string;
  language: LangId;
  code: string;
  tags: string[];
  difficulty: Difficulty;
  noteMd: string;
  lineNotes: LineNote[];
  favorite: boolean;
  mastery: number;
  bestWpm: number;
  bestAccuracy: number;
  practiceCount: number;
  lastPracticedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export type SnippetInput = Pick<
  Snippet,
  "title" | "language" | "code" | "tags" | "difficulty" | "noteMd" | "lineNotes"
> &
  Partial<Pick<Snippet, "favorite">>;

export interface Concept {
  name: string;
  done: boolean;
}

export type HelperId =
  | "closeBrackets"
  | "autocomplete"
  | "autoCloseTag"
  | "autoRenameTag"
  | "emmet"
  | "vueDirectives"
  | "vuetify"
  | "mdi"
  | "sqlUpper";

export type HelperSettings = Partial<Record<HelperId, boolean>>;

export interface LanguageDoc {
  id: LangId;
  summaryMd: string;
  /** undefined until the user changes the starter checklist */
  concepts?: Concept[];
  helpers: HelperSettings;
  updatedAt: number;
}

export type PracticeMode = "ghost" | "cloze" | "blind";

export interface Session {
  id?: string;
  snippetId: string;
  language: LangId;
  mode: PracticeMode;
  wpm: number;
  accuracy: number;
  errors: number;
  durationSec: number;
  finishedAt: number;
}

export interface Settings {
  stopOnError: boolean;
  practiceHelpers: boolean;
  showKeyboard: boolean;
  typingSound: boolean;
  /** levels passed per guided lesson, see lib/lessons/progress */
  lessons: Record<string, number>;
}
