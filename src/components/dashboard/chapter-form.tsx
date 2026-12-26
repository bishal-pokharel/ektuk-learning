"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useState } from "react";
import { type ChapterState, saveChapter } from "@/chapters/actions";
import { ErrorMessage, TextArea } from "@/components/form";
import type { ChapterToEdit } from "@/db/dashboard-queries";
import { ChapterBasics } from "./chapter-basics";
import { LinksEditor } from "./links-editor";
import { useLeaveWarning } from "./use-leave-warning";

export function ChapterForm({ chapter }: { chapter: ChapterToEdit }) {
  const [state, formAction, isPending] = useActionState(save, null);
  const isStory = chapter.schoolId === null;
  const isLive = chapter.status === "published";

  // Did the person type something after the last save? We remember which answer from the server
  // was on the screen while they typed. A newer answer that says "saved" means: all is safe.
  const [typedDuring, setTypedDuring] = useState<ChapterState | "nothing">("nothing");
  const isUnsaved =
    typedDuring !== "nothing" && (typedDuring === state || state?.isSaved !== true);
  useLeaveWarning(isUnsaved && !isPending);

  const markTyped = () => setTypedDuring(state);

  // Without internet, saveChapter() can't even start. Then we answer ourselves, and give the
  // words back, so the teacher doesn't lose them.
  async function save(previous: ChapterState, formData: FormData): Promise<ChapterState> {
    try {
      return await saveChapter(chapter.id, chapter.version, previous, formData);
    } catch (error) {
      unstable_rethrow(error); // Next.js uses some "errors" for its own work. Let those pass
      return {
        error: "We could not save. Check your internet and press Save again. Your words are still here.",
        typed: Object.fromEntries(formData) as Record<string, string>,
      };
    }
  }

  // What a box shows first: after a mistake, what the person typed. Otherwise, what is saved.
  function start(name: string, saved: string | number | null) {
    return state?.typed ? (state.typed[name] ?? "") : String(saved ?? "");
  }

  return (
    <form action={formAction} onInput={markTyped}>
      {/* While saving, nobody can type. Otherwise those last letters would be lost. */}
      <fieldset disabled={isPending} className="min-w-0 space-y-10">
        <Part title="Basics">
          <ChapterBasics isStory={isStory} start={(name) => start(name, chapter[name])} />
          <TextArea
            label="Description"
            hint="Two or three sentences. Students read this before they start."
            name="description"
            defaultValue={start("description", chapter.description)}
            maxLength={1000}
          />
        </Part>

        <Part title="For the student">
          <TextArea
            label="What you will learn"
            hint="One point on each line, at most 8."
            name="learningPoints"
            defaultValue={start("learningPoints", chapter.learningPoints?.join("\n") ?? null)}
            maxLength={1300}
          />
          <TextArea
            label="Talk about it"
            hint="A question to discuss in class or at home."
            name="talkAbout"
            defaultValue={start("talkAbout", chapter.talkAbout)}
            maxLength={500}
            rows={2}
          />
        </Part>

        <Part title="Read and watch more">
          <p className="text-slate-600">
            Links to other pages, for example YouTube, E-Pustakalaya or an online book.
          </p>
          {/* A new version means a new save, so the rows start again from what was saved. */}
          <LinksEditor key={chapter.version} saved={chapter.links} onChange={markTyped} />
        </Part>

        {/* sticky keeps the buttons in view, however long the form is. */}
        <div className="sticky bottom-0 -mx-6 space-y-3 border-t border-slate-300 bg-white px-6 py-4">
          <ErrorMessage text={isPending ? null : state?.error} />
          <div className="flex flex-wrap items-center gap-3">
            <FormButton value="save" isMain={isLive}>
              {isPending ? "Saving…" : isLive ? "Save changes" : "Save draft"}
            </FormButton>
            {isLive ? (
              <FormButton value="unpublish">Take back to draft</FormButton>
            ) : (
              <FormButton value="publish" isMain>
                Publish
              </FormButton>
            )}
            <p role="status" className={isUnsaved ? "text-slate-600" : "text-green-900"}>
              {!isPending && (isUnsaved ? "Not saved yet" : state?.message)}
            </p>
          </div>
        </div>
      </fieldset>
    </form>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <h2 className="font-heading text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

type ButtonProps = { value: string; isMain?: boolean; children: React.ReactNode };

// Both buttons send the same form. name and value tell the server which one was pressed.
function FormButton({ value, isMain = false, children }: ButtonProps) {
  return (
    <button
      type="submit"
      name="button"
      value={value}
      className={`min-h-12 rounded-lg border border-brand px-5 font-bold disabled:opacity-60 ${
        isMain ? "bg-brand text-white" : "text-brand"
      }`}
    >
      {children}
    </button>
  );
}