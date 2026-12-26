"use client";

import { unstable_rethrow } from "next/navigation";
import { type ChangeEvent, useState, useTransition } from "react";
import { ErrorMessage } from "@/components/form";
import { SchoolLogo } from "@/components/logo";
import { removeLogo, saveLogo } from "@/schools/logo-actions";
import { shrinkPicture } from "./shrink-picture";

type Props = { schoolId: string; logo: string | null };

// Choosing a picture saves it at once. There is no extra Save button to forget.
export function LogoPicker({ schoolId, logo }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition(); // true while the server is working

  // Runs an action and shows its error. If the internet stops in the middle, the page stays.
  async function run(action: () => Promise<string | null>) {
    try {
      setError(await action());
    } catch (problem) {
      unstable_rethrow(problem); // lets Next.js do its own work, like going to the login page
      setError("This did not work. Check your internet, then try again.");
    }
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    startTransition(async () => {
      const small = await shrinkPicture(file, 512);
      input.value = ""; // so the same file can be chosen again
      if (!small) {
        setError("We can't read this file. Use a JPG, PNG or WebP picture.");
        return;
      }
      const formData = new FormData();
      formData.set("logo", small);
      await run(() => saveLogo(schoolId, formData));
    });
  }

  return (
    <section aria-label="School logo">
      <h2 className="font-heading text-2xl font-bold">School logo</h2>
      <div className="mt-4 flex flex-wrap items-center gap-5">
        <div className="flex size-28 shrink-0 items-center justify-center rounded-lg border border-slate-300 p-2">
          {logo ? (
            <SchoolLogo image={logo} alt="Your school's logo now" className="max-h-full max-w-full" />
          ) : (
            <p className="text-center text-slate-600">No logo yet</p>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {/* The real file button is ugly and can't be styled, so it is invisible (sr-only) and
                the label is the button. focus-within shows where a keyboard user is. */}
            <label
              className={`flex min-h-11 cursor-pointer items-center rounded-lg bg-brand px-5 font-bold text-white focus-within:ring-4 focus-within:ring-lamp ${isPending ? "opacity-60" : ""}`}
            >
              {isPending ? "Saving…" : logo ? "Change the logo" : "Choose a picture"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isPending}
                onChange={choose}
                className="sr-only"
              />
            </label>
            {logo && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => startTransition(() => run(() => removeLogo(schoolId)))}
                className="min-h-11 text-brand underline disabled:opacity-60"
              >
                Remove the logo
              </button>
            )}
          </div>
          <p className="mt-2 text-slate-600">JPG, PNG or WebP. A square picture looks best.</p>
        </div>
      </div>
      {error && (
        <div className="mt-4">
          <ErrorMessage text={error} />
        </div>
      )}
    </section>
  );
}