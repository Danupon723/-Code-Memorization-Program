"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { firebaseEnabled } from "@/lib/firebase";
import type { LangId } from "@/lib/languages";
import { createLocalRepo } from "@/lib/repo/local";
import { DEFAULT_SETTINGS, type Repo } from "@/lib/repo/types";
import type { LanguageDoc, Settings, Snippet } from "@/lib/types";

const GUEST_KEY = "codememo:guest";

interface AuthState {
  /** auth has resolved (always true when Firebase is not configured) */
  ready: boolean;
  user: User | null;
  guest: boolean;
}

interface DataValue {
  firebaseEnabled: boolean;
  auth: AuthState;
  repo: Repo | null;
  loaded: boolean;
  snippets: Snippet[];
  languages: Partial<Record<LangId, LanguageDoc>>;
  settings: Settings;
  /** false until the saved settings have arrived (`settings` holds the defaults) */
  settingsLoaded: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
}

const Ctx = createContext<DataValue | null>(null);

export function useData(): DataValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useData must be used inside <DataProvider>");
  return v;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    ready: !firebaseEnabled,
    user: null,
    guest: !firebaseEnabled,
  });
  const [repo, setRepo] = useState<Repo | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [languages, setLanguages] = useState<Partial<Record<LangId, LanguageDoc>>>({});
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Auth
  useEffect(() => {
    if (!firebaseEnabled) return;
    let unsub = () => {};
    let cancelled = false;
    (async () => {
      const [{ onAuthStateChanged, getRedirectResult }, { firebaseAuth }] = await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase"),
      ]);
      const a = firebaseAuth();
      getRedirectResult(a).catch(() => {});
      if (cancelled) return;
      unsub = onAuthStateChanged(a, (user) => {
        setAuth({ ready: true, user, guest: !user && localStorage.getItem(GUEST_KEY) === "1" });
      });
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  // Pick the storage backend
  useEffect(() => {
    if (!auth.ready) return;
    let cancelled = false;
    (async () => {
      if (auth.user) {
        const { createFirestoreRepo } = await import("@/lib/repo/firestore");
        if (!cancelled) setRepo(createFirestoreRepo(auth.user.uid));
      } else if (auth.guest) {
        setRepo(createLocalRepo());
      } else {
        setRepo(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [auth.ready, auth.user, auth.guest]);

  // Subscribe to data
  useEffect(() => {
    if (!repo) return;
    let got = 0;
    const mark = () => {
      got++;
      if (got >= 1) setLoaded(true);
    };
    const u1 = repo.subscribeSnippets((s) => {
      setSnippets(s);
      mark();
    });
    const u2 = repo.subscribeLanguages((ls) => {
      const map: Partial<Record<LangId, LanguageDoc>> = {};
      for (const l of ls) map[l.id] = l;
      setLanguages(map);
    });
    const u3 = repo.subscribeSettings((s) => {
      setSettings(s);
      setSettingsLoaded(true);
    });
    return () => {
      u1();
      u2();
      u3();
      setLoaded(false);
      setSettingsLoaded(false);
    };
  }, [repo]);

  const value = useMemo<DataValue>(
    () => ({
      firebaseEnabled,
      auth,
      repo,
      loaded,
      snippets,
      languages,
      settings,
      settingsLoaded,
      async signInWithGoogle() {
        const [{ GoogleAuthProvider, signInWithPopup, signInWithRedirect }, { firebaseAuth }] =
          await Promise.all([import("firebase/auth"), import("@/lib/firebase")]);
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        try {
          await signInWithPopup(firebaseAuth(), provider);
        } catch (e) {
          const code = (e as { code?: string }).code ?? "";
          if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
            await signInWithRedirect(firebaseAuth(), provider);
            return;
          }
          if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
          throw e;
        }
        localStorage.removeItem(GUEST_KEY);
      },
      async signOut() {
        localStorage.removeItem(GUEST_KEY);
        if (firebaseEnabled && auth.user) {
          const [{ signOut }, { firebaseAuth }] = await Promise.all([
            import("firebase/auth"),
            import("@/lib/firebase"),
          ]);
          await signOut(firebaseAuth());
        }
        setAuth((s) => ({ ...s, user: null, guest: false }));
      },
      continueAsGuest() {
        localStorage.setItem(GUEST_KEY, "1");
        setAuth((s) => ({ ...s, guest: true }));
      },
    }),
    [auth, repo, loaded, snippets, languages, settings, settingsLoaded],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
