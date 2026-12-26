"use client";

import { useActionState } from "react";
import { createChapter } from "@/chapters/actions";
import { ErrorMessage, SubmitButton } from "@/components/form";
import { ChapterBasics } from "./chapter-basics";

export function NewChapterForm({ isStory }: { isStory: boolean }) {
  const [state, formAction, isPending] = useActionState(createChapter, null);

  return (
    <form action={formAction} className="space-y-5">
      <ChapterBasics isStory={isStory} start={(name) => state?.typed?.[name] ?? ""} />
      <ErrorMessage text={state?.error} />
      <SubmitButton isPending={isPending}>Continue</SubmitButton>
    </form>
  );
}