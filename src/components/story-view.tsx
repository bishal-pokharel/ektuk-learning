import { getStories, type Chapter } from "@/db/queries";
import { ChapterView } from "./chapter-view";
import { StoryCard } from "./story-card";

type Props = {
  story: Chapter;
  storiesPath: string; // "/stories", or "/abc-school/stories" inside a school
  path: { href: string; label: string }[]; // the small links above the title
};

// The page of one EkTuk Story. The global site and the school pages both use it. Every link is
// made from storiesPath, so inside a school all links stay inside the school.
export async function StoryView({ story, storiesPath, path }: Props) {
  const moreStories = await getStories({ except: story.id, limit: 3 });

  return (
    <main>
      <ChapterView
        chapter={story}
        kind="story"
        basePath={`${storiesPath}/${story.id}`}
        path={path}
      />

      {moreStories.length > 0 && (
        <section className="border-t border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="font-heading text-3xl font-bold">More stories</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {moreStories.map((other) => (
                <li key={other.id}>
                  <StoryCard story={other} href={`${storiesPath}/${other.id}`} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}