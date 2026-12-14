import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { firestore } from "../firebase";
import type { LangId } from "../languages";
import type { LanguageDoc, Settings, Snippet } from "../types";
import { DEFAULT_SETTINGS, newSnippet, type Repo } from "./types";

/** Tell the UI that a cloud read or write failed (shown as a toast). */
export function reportCloudError(err: unknown) {
  console.error("Firestore error", err);
  const code = (err as { code?: string })?.code ?? "unknown";
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("codememo:cloud-error", { detail: code }));
  }
}

/**
 * Firestore applies writes to the local cache at once and syncs later, but
 * the returned promise only settles when the server answers (never, when
 * offline or when the database was not created). So writes are not awaited:
 * the UI moves on and failures are reported.
 */
function background(p: Promise<unknown>) {
  p.catch(reportCloudError);
}

/** Firestore layout: everything lives under users/{uid}. */
export function createFirestoreRepo(uid: string): Repo {
  const db = firestore();
  const userDoc = doc(db, "users", uid);
  const snippets = collection(userDoc, "snippets");
  const languages = collection(userDoc, "languages");
  const sessions = collection(userDoc, "sessions");

  return {
    kind: "firestore",
    subscribeSnippets(cb) {
      return onSnapshot(
        query(snippets, orderBy("updatedAt", "desc")),
        (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Omit<Snippet, "id">), id: d.id }))),
        (err) => {
          reportCloudError(err);
          cb([]);
        },
      );
    },
    subscribeLanguages(cb) {
      return onSnapshot(
        languages,
        (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Omit<LanguageDoc, "id">), id: d.id as LangId }))),
        (err) => {
          reportCloudError(err);
          cb([]);
        },
      );
    },
    subscribeSettings(cb) {
      return onSnapshot(
        userDoc,
        (snap) => {
          const s = (snap.data()?.settings ?? {}) as Partial<Settings>;
          cb({ ...DEFAULT_SETTINGS, ...s });
        },
        (err) => {
          reportCloudError(err);
          cb(DEFAULT_SETTINGS);
        },
      );
    },
    async createSnippet(input) {
      const { id: _ignored, ...rest } = newSnippet(input, "", Date.now());
      void _ignored;
      const ref = doc(snippets);
      background(setDoc(ref, rest));
      return ref.id;
    },
    async updateSnippet(id, patch) {
      const { id: _ignored, ...rest } = patch;
      void _ignored;
      background(updateDoc(doc(snippets, id), { ...rest, updatedAt: Date.now() }));
    },
    async deleteSnippet(id) {
      background(deleteDoc(doc(snippets, id)));
    },
    async saveLanguage(id, patch) {
      background(setDoc(doc(languages, id), { ...patch, updatedAt: Date.now() }, { merge: true }));
    },
    async saveSettings(patch) {
      background(setDoc(userDoc, { settings: patch }, { merge: true }));
    },
    async addSession(s) {
      background(addDoc(sessions, s));
    },
  };
}
