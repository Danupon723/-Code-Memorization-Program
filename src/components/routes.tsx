"use client";

import { PracticeView } from "./PracticeView";
import { SnippetForm } from "./SnippetForm";
import { WithSnippet } from "./WithSnippet";

export function PracticeRoute() {
  return <WithSnippet render={(s) => <PracticeView key={s.id} snippet={s} />} />;
}

export function EditRoute() {
  return <WithSnippet render={(s) => <SnippetForm key={s.id} existing={s} />} />;
}
