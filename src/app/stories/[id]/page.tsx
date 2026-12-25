import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExerciseList } from "@/components/exercise-list";
import { Cover, StoryCard } from "@/components/story-card";
import { VideoPlayer } from "@/components/video/video-player";
import { getStories, getStory } from "@/db/queries";

type Props = { params: Promise<{ id: string }> };

// The browser tab, and the text shown when someone shares the link.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const story = await getStory(id);
  if (!story) return { title: "Not found | EkTuk" };
  return { title: `${story.title} | EkTuk`, description: story.description ?? undefined };
}

export default async function StoryPage({ params }: Props) {
  const { id } = await params;
  const story = await getStory(id);

  if (!story) notFound();

  const moreStories = await getStories({ except: story.id, limit: 3 });

  return (
    <main>
      <div className="mx-auto max-w-6xl px-6 pb-14 pt-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-slate-600">
          <Link href="/#stories" className="text-brand underline">
            Stories
          </Link>
          {story.theme && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/?theme=${encodeURIComponent(story.theme)}#stories`}
                className="text-brand underline"
              >
                {story.theme}
              </Link>
            </>
          )}
        </nav>
        <h1 className="mt-2 font-heading text-3xl font-bold leading-tight sm:text-4xl">
          {story.title}
        </h1>

        {/* Computer: video and details on the left, exercises on the right.
            Phone: video, then exercises, then details, in the order written here. */}
        <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* ---------- Video ---------- */}
          {story.video ? (
            <VideoPlayer
              title={story.title}
              poster={story.coverPath}
              video={story.video}
              exercises={story.exercises.map(({ id, title }) => ({
                id,
                title,
                href: `/stories/${story.id}/exercises/${id}`,
              }))}
            />
          ) : (
            <div className="self-start overflow-hidden rounded-lg bg-navy text-white">
              <Cover path={story.coverPath} priority rounded={false} />
              <p className="px-5 py-3">
                {story.exercises.length > 0
                  ? "The video is coming soon. You can already do the exercises."
                  : "The video is coming soon."}
              </p>
            </div>
          )}

          {/* ---------- Exercises ---------- */}
          {/* row-span-2 lets this column sit beside both the video and the details.
              sticky keeps it in view while the details scroll. */}
          <section className="self-start rounded-lg border border-slate-300 lg:sticky lg:top-6 lg:row-span-2">
            <ExerciseList storyId={story.id} exercises={story.exercises} />
          </section>

          {/* ---------- Details. Each part appears only if the story has it ---------- */}
          <div className="max-w-2xl space-y-10">
            {story.description && (
              <section>
                <h2 className="font-heading text-2xl font-bold">About this story</h2>
                <p className="mt-2 text-lg">{story.description}</p>
              </section>
            )}

            {story.learningPoints && story.learningPoints.length > 0 && (
              <section>
                <h2 className="font-heading text-2xl font-bold">What you will learn</h2>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-lg marker:text-lamp">
                  {story.learningPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            )}

            {story.words.length > 0 && (
              <section>
                <h2 className="font-heading text-2xl font-bold">Words in this story</h2>
                {/* dl, dt and dd are the HTML tags for words and their meanings. */}
                <dl className="mt-2 grid gap-x-10 text-lg sm:grid-cols-2">
                  {story.words.map((item) => (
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

            {story.talkAbout && (
              <section className="rounded-lg bg-mist p-6">
                <h2 className="font-heading text-2xl font-bold">Talk about it</h2>
                <p className="mt-2 text-lg">{story.talkAbout}</p>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* ---------- More stories ---------- */}
      {moreStories.length > 0 && (
        <section className="border-t border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="font-heading text-3xl font-bold">More stories</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {moreStories.map((other) => (
                <li key={other.id}>
                  <StoryCard story={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}