import type { LangId } from "../languages";
import type { LanguageDoc, Session, Settings, Snippet, SnippetInput } from "../types";
import { SAMPLE_SNIPPETS } from "../samples";
import { DEFAULT_SETTINGS, newSnippet, type Repo } from "./types";

const KEY = "codememo:v1";

interface LocalData {
  snippets: Snippet[];
  languages: LanguageDoc[];
  sessions: Session[];
  settings: Settings;
}

type Listener = () => void;

function load(): LocalData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<LocalData>;
      return {
        snippets: d.snippets ?? [],
        languages: d.languages ?? [],
        sessions: d.sessions ?? [],
        settings: { ...DEFAULT_SETTINGS, ...d.settings },
      };
    }
  } catch {
    // fall through to sample data
  }
  const now = Date.now();
  return {
    snippets: SAMPLE_SNIPPETS.map((s, i) => newSnippet(s, `sample-${i + 1}`, now - i * 60000)),
    languages: [],
    sessions: [],
    settings: DEFAULT_SETTINGS,
  };
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Keeps everything in this browser's localStorage. */
export function createLocalRepo(): Repo {
  let data = load();
  const listeners = new Set<Listener>();
  const commit = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage full or blocked: keep working in memory
    }
    listeners.forEach((l) => l());
  };
  const subscribe = <T,>(pick: () => T, cb: (v: T) => void) => {
    const l = () => cb(pick());
    listeners.add(l);
    l();
    return () => {
      listeners.delete(l);
    };
  };

  return {
    kind: "local",
    subscribeSnippets: (cb) =>
      subscribe(() => [...data.snippets].sort((a, b) => b.updatedAt - a.updatedAt), cb),
    subscribeLanguages: (cb) => subscribe(() => data.languages, cb),
    subscribeSettings: (cb) => subscribe(() => data.settings, cb),
    async createSnippet(input: SnippetInput) {
      const id = uid();
      data = { ...data, snippets: [newSnippet(input, id, Date.now()), ...data.snippets] };
      commit();
      return id;
    },
    async updateSnippet(id, patch) {
      data = {
        ...data,
        snippets: data.snippets.map((s) =>
          s.id === id ? { ...s, ...patch, id, updatedAt: Date.now() } : s,
        ),
      };
      commit();
    },
    async deleteSnippet(id) {
      data = { ...data, snippets: data.snippets.filter((s) => s.id !== id) };
      commit();
    },
    async saveLanguage(id: LangId, patch) {
      const cur = data.languages.find((l) => l.id === id);
      const next: LanguageDoc = {
        id,
        summaryMd: "",
        helpers: {},
        ...cur,
        ...patch,
        updatedAt: Date.now(),
      };
      data = { ...data, languages: [...data.languages.filter((l) => l.id !== id), next] };
      commit();
    },
    async saveSettings(patch) {
      data = { ...data, settings: { ...data.settings, ...patch } };
      commit();
    },
    async addSession(s) {
      data = { ...data, sessions: [...data.sessions.slice(-499), { ...s, id: uid() }] };
      commit();
    },
  };
}
