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
      return onSnapshot(query(snippets, orderBy("updatedAt", "desc")), (snap) => {
        cb(snap.docs.map((d) => ({ ...(d.data() as Omit<Snippet, "id">), id: d.id })));
      });
    },
    subscribeLanguages(cb) {
      return onSnapshot(languages, (snap) => {
        cb(snap.docs.map((d) => ({ ...(d.data() as Omit<LanguageDoc, "id">), id: d.id as LangId })));
      });
    },
    subscribeSettings(cb) {
      return onSnapshot(userDoc, (snap) => {
        const s = (snap.data()?.settings ?? {}) as Partial<Settings>;
        cb({ ...DEFAULT_SETTINGS, ...s });
      });
    },
    async createSnippet(input) {
      const { id: _ignored, ...rest } = newSnippet(input, "", Date.now());
      void _ignored;
      const ref = await addDoc(snippets, rest);
      return ref.id;
    },
    async updateSnippet(id, patch) {
      const { id: _ignored, ...rest } = patch;
      void _ignored;
      await updateDoc(doc(snippets, id), { ...rest, updatedAt: Date.now() });
    },
    async deleteSnippet(id) {
      await deleteDoc(doc(snippets, id));
    },
    async saveLanguage(id, patch) {
      await setDoc(doc(languages, id), { ...patch, updatedAt: Date.now() }, { merge: true });
    },
    async saveSettings(patch) {
      await setDoc(userDoc, { settings: patch }, { merge: true });
    },
    async addSession(s) {
      await addDoc(sessions, s);
    },
  };
}
