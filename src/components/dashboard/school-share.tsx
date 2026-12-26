"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { changeSchoolCode } from "@/schools/actions";
import { showCode } from "@/schools/code";

type Props = { id: string; slug: string; code: string; canChangeCode: boolean };

// The school's link and code, ready to send to students.
export function SchoolShare({ id, slug, code, canChangeCode }: Props) {
  const [copied, setCopied] = useState(false);
  // Only the browser knows the start of the address (localhost or the live site).
  // On the server it is empty, and the browser fills it in.
  const origin = useSyncExternalStore(
    () => () => {}, // it never changes, so there is nothing to listen to
    () => window.location.origin,
    () => "",
  );

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(
        `Our lessons on EkTuk: ${origin}/${slug}\nSchool code: ${showCode(code)}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Copying is blocked in this browser. The text can still be selected by hand.
    }
  }

  return (
    <section aria-label="For students" className="mt-6 max-w-3xl rounded-lg bg-mist p-6">
      <dl className="grid gap-5 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-slate-600">Link for students</dt>
          <dd className="text-lg font-bold wrap-anywhere">
            <Link href={`/${slug}`} className="text-brand underline">
              {origin.replace(/^https?:\/\//, "")}/{slug}
            </Link>
          </dd>
        </div>
        <div>
          <dt className="text-slate-600">School code</dt>
          <dd className="text-2xl font-bold tabular-nums">{showCode(code)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={copyMessage}
          className="min-h-11 rounded-lg bg-brand px-5 font-bold text-white"
        >
          {copied ? "Copied" : "Copy both for students"}
        </button>
        {canChangeCode && (
          <form
            action={() => changeSchoolCode(id)}
            onSubmit={(event) => {
              // This changes something for every student, so ask first.
              const sure = window.confirm(
                "Make a new code? Every student must write the new code to open the lessons.",
              );
              if (!sure) event.preventDefault();
            }}
          >
            <button type="submit" className="min-h-11 text-brand underline">
              Make a new code
            </button>
          </form>
        )}
      </div>
    </section>
  );
}