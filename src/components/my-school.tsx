"use client";

import Link from "next/link";
import { useEffect } from "react";
import { readSaved, toObject, useSaved, writeSaved } from "@/browser-storage";

// The browser remembers which school the student belongs to. It saves only the name and the
// link, never the code or the key, so nothing here is secret.
const KEY = "ektuk-my-school";

type Props = { slug: string; name: string; isOpen: boolean };

// Goes on the school page and shows nothing. It saves the school when the lessons are open,
// and forgets it when the student presses "Forget the school code".
export function RememberSchool({ slug, name, isOpen }: Props) {
  useEffect(() => {
    if (isOpen) writeSaved(KEY, { slug, name });
    else if (toObject(readSaved(KEY)).slug === slug) writeSaved(KEY, null);
  }, [slug, name, isOpen]);

  return null;
}

// The way back to the school, on every page of the global site.
export function MySchoolLink() {
  const { slug, name } = toObject(useSaved(KEY));

  // Anyone can edit localStorage, so check the shape before making a link from it.
  if (typeof slug !== "string" || !/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  if (typeof name !== "string" || !name) return null;

  return (
    <div className="bg-navy text-white">
      <div className="mx-auto max-w-6xl px-6">
        <Link href={`/${slug}`} className="flex min-h-11 items-center gap-2 font-bold underline">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5 shrink-0 fill-none stroke-lamp stroke-3"
          >
            <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="truncate">Back to {name}</span>
        </Link>
      </div>
    </div>
  );
}