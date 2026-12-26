import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilterLink } from "@/components/filter-link";
import { StoryCard } from "@/components/story-card";
import { getStories, getThemes } from "@/db/queries";
import { getSchoolPage } from "@/schools/access";

export const metadata: Metadata = { title: "EkTuk Stories | EkTuk", robots: { index: false } };

type Props = {
  params: Promise<{ school: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// All EkTuk Stories, inside a school. They are public, so no school code is needed.
export default async function SchoolStoriesPage({ params, searchParams }: Props) {
  const school = await getSchoolPage((await params).school);
  if (!school) notFound();

  const query = await searchParams;
  const theme = typeof query.theme === "string" ? query.theme : "";
  const [stories, themes] = await Promise.all([getStories({ theme }), getThemes()]);
  const storiesPath = `/${school.slug}/stories`;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-heading text-4xl font-bold">EkTuk Stories</h1>

      <nav aria-label="Themes" className="mt-5 flex flex-wrap gap-2">
        <FilterLink label="All" href={storiesPath} isCurrent={theme === ""} />
        {themes.map((name) => (
          <FilterLink
            key={name}
            label={name}
            href={`${storiesPath}?theme=${encodeURIComponent(name)}`}
            isCurrent={theme === name}
          />
        ))}
      </nav>

      {stories.length === 0 && <p className="mt-8 text-lg">No stories here yet.</p>}
      <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story.id}>
            <StoryCard story={story} href={`${storiesPath}/${story.id}`} />
          </li>
        ))}
      </ul>
    </main>
  );
}