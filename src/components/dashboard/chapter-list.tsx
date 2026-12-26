import Link from "next/link";
import type { getMyChapters } from "@/db/dashboard-queries";
import { ChapterStatus } from "./chapter-status";
import { RestoreButton } from "./trash-buttons";

type Props = { chapters: Awaited<ReturnType<typeof getMyChapters>>["chapters"]; isTrash: boolean };

// The dates are shown in Nepal's time, wherever the server is.
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Kathmandu" });

export function ChapterList({ chapters, isTrash }: Props) {
  return (
    <ul className="mt-5 border-t border-slate-200">
      {chapters.map((chapter) => {
        // A teacher can change only their own lessons, but can look at every one.
        const href = chapter.canEdit ? `/dashboard/lessons/${chapter.id}` : `/preview/${chapter.id}`;
        return (
          <li
            key={chapter.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200 py-4"
          >
            <div className="min-w-0">
              <p className="text-lg font-bold wrap-anywhere">
                {isTrash ? (
                  chapter.title
                ) : (
                  <Link href={href} className="text-brand underline">
                    {chapter.title}
                  </Link>
                )}
              </p>
              <p className="text-slate-600">
                {chapter.grade ? `Grade ${chapter.grade}, ${chapter.subject}` : chapter.theme}
                {chapter.teacher && `, by ${chapter.teacher}`}. Changed {day.format(chapter.updatedAt)}
              </p>
            </div>
            {!isTrash && <ChapterStatus status={chapter.status} />}
            {isTrash && chapter.canEdit && <RestoreButton id={chapter.id} title={chapter.title} />}
          </li>
        );
      })}
    </ul>
  );
}