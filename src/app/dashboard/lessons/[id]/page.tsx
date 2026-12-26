import type { Metadata } from "next";
import Link from "next/link";
import { checkParts } from "@/chapters/rules";
import { ChapterForm } from "@/components/dashboard/chapter-form";
import { ChapterStatus } from "@/components/dashboard/chapter-status";
import { TrashButton } from "@/components/dashboard/trash-buttons";
import { getChapterToEdit, getMySchool } from "@/db/dashboard-queries";

export const metadata: Metadata = { title: "Edit | EkTuk", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default async function EditChapterPage({ params }: Props) {
  // It checks the login and the permission, and gives "not found" to everyone else.
  const chapter = await getChapterToEdit((await params).id);
  const school = await getMySchool();
  const isLive = chapter.status === "published";
  const livePath = school ? `/${school.slug}/lessons/${chapter.id}` : `/stories/${chapter.id}`;

  return (
    <>
      <Link href="/dashboard" className="text-brand underline">
        {school ? "All lessons" : "All stories"}
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="font-heading text-4xl font-bold leading-tight wrap-anywhere">{chapter.title}</h1>
        <ChapterStatus status={chapter.status} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* On a phone this box comes first, on a computer it stands on the right. */}
        <aside className="self-start rounded-lg bg-mist p-5 lg:sticky lg:top-6 lg:order-last">
          <h2 className="font-heading text-xl font-bold">
            {isLive ? "Students can see it" : "Before you publish"}
          </h2>
          {!isLive && (
            <ul className="mt-2 space-y-1">
              {checkParts(chapter).map((part) => (
                <li key={part.name} className="flex gap-2">
                  <span aria-hidden="true" className={part.isDone ? "text-green-800" : "text-slate-500"}>
                    {part.isDone ? "✓" : "○"}
                  </span>
                  <span>
                    It has {part.name}
                    <span className="sr-only">{part.isDone ? ": done" : ": still missing"}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-col items-start">
            <Link
              href={isLive ? livePath : `/preview/${chapter.id}`}
              className="flex min-h-11 items-center font-bold text-brand underline"
            >
              {isLive ? "Open the student page" : "See it like a student"}
            </Link>
            <TrashButton id={chapter.id} title={chapter.title} />
          </div>
        </aside>

        <ChapterForm chapter={chapter} />
      </div>
    </>
  );
}