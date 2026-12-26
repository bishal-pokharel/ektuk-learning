import Link from "next/link";
import type { Chapter } from "@/db/queries";
import { ExerciseList } from "./exercise-list";
import { Cover } from "./story-card";
import { VideoPlayer } from "./video/video-player";

type Props = {
  chapter: Chapter;
  kind: "story" | "lesson"; // only changes the words on the page
  basePath: string; // the address of this page, e.g. /stories/123
  path: { href: string; label: string }[]; // the small links above the title
};

// The page for one chapter: video, exercises and details.
// EkTuk Stories and school lessons both use it, so they always look and work the same.
export function ChapterView({ chapter, kind, basePath, path }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-14 pt-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-2 text-slate-600">
        {path.map((link, i) => (
          <span key={link.href} className="flex gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            <Link href={link.href} className="text-brand underline">
              {link.label}
            </Link>
          </span>
        ))}
      </nav>
      <h1 className="mt-2 font-heading text-3xl font-bold leading-tight sm:text-4xl">
        {chapter.title}
      </h1>

      {/* Computer: video and details on the left, exercises on the right.
          Phone: video, then exercises, then details, in the order written here. */}
      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------- Video ---------- */}
        {chapter.video ? (
          <VideoPlayer
            title={chapter.title}
            poster={chapter.coverPath}
            video={chapter.video}
            exercises={chapter.exercises.map(({ id, title }) => ({
              id,
              title,
              href: `${basePath}/exercises/${id}`,
            }))}
          />
        ) : (
          <div
            className={`self-start overflow-hidden rounded-lg ${kind === "story" ? "bg-navy text-white" : ""}`}
          >
            <Cover
              path={chapter.coverPath}
              text={chapter.subject ?? chapter.theme}
              priority
              rounded={false}
            />
            {/* A teacher may make a lesson without a video, so only stories promise one. */}
            {kind === "story" && (
              <p className="px-5 py-3">
                {chapter.exercises.length > 0
                  ? "The video is coming soon. You can already do the exercises."
                  : "The video is coming soon."}
              </p>
            )}
          </div>
        )}

        {/* ---------- Exercises ---------- */}
        {/* row-span-2 lets this column sit beside both the video and the details.
            sticky keeps it in view while the details scroll. */}
        <section className="self-start rounded-lg border border-slate-300 lg:sticky lg:top-6 lg:row-span-2">
          <ExerciseList basePath={basePath} exercises={chapter.exercises} />
        </section>

        {/* ---------- Details. Each part appears only if the chapter has it ---------- */}
        <div className="max-w-2xl space-y-10">
          {chapter.description && (
            <section>
              <h2 className="font-heading text-2xl font-bold">About this {kind}</h2>
              {/* whitespace-pre-line keeps the empty lines that the teacher typed. */}
              <p className="mt-2 whitespace-pre-line text-lg wrap-anywhere">{chapter.description}</p>
            </section>
          )}

          {chapter.learningPoints && chapter.learningPoints.length > 0 && (
            <section>
              <h2 className="font-heading text-2xl font-bold">What you will learn</h2>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-lg marker:text-lamp">
                {chapter.learningPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          )}

          {chapter.words.length > 0 && (
            <section>
              <h2 className="font-heading text-2xl font-bold">Words in this {kind}</h2>
              {/* dl, dt and dd are the HTML tags for words and their meanings. */}
              <dl className="mt-2 grid gap-x-10 text-lg sm:grid-cols-2">
                {chapter.words.map((item) => (
                  <div
                    key={item.word}
                    className="flex justify-between gap-4 border-b border-slate-200 py-2"
                  >
                    <dt className="font-bold">{item.word}</dt>
                    <dd>{item.meaning}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {chapter.talkAbout && (
            <section className="rounded-lg bg-mist p-6">
              <h2 className="font-heading text-2xl font-bold">Talk about it</h2>
              <p className="mt-2 whitespace-pre-line text-lg wrap-anywhere">{chapter.talkAbout}</p>
            </section>
          )}

          {chapter.links.length > 0 && (
            <section>
              <h2 className="font-heading text-2xl font-bold">Read and watch more</h2>
              <ul className="mt-2 border-t border-slate-200">
                {chapter.links.map((link) => (
                  <li key={link.url} className="border-b border-slate-200 py-3">
                    {/* noopener: the other site can't control our page.
                        noreferrer: it isn't told which lesson the student came from. */}
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-brand underline wrap-anywhere"
                    >
                      {link.title}
                    </a>
                    {/* The real site name, so nobody is surprised where the link goes. */}
                    <p className="text-slate-600 wrap-anywhere">
                      {new URL(link.url).hostname.replace(/^www\./, "")}, opens in a new tab
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}