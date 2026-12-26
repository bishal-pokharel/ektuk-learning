import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryView } from "@/components/story-view";
import { getStory } from "@/db/queries";
import { getSchoolPage } from "@/schools/access";

type Props = { params: Promise<{ school: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStory((await params).id);
  // Google should show only the global address of a story, not one copy for each school.
  return { title: story ? `${story.title} | EkTuk` : "Not found | EkTuk", robots: { index: false } };
}

// The same story as /stories/[id], but every link stays inside the school.
export default async function SchoolStoryPage({ params }: Props) {
  const { school: slug, id } = await params;
  const [school, story] = await Promise.all([getSchoolPage(slug), getStory(id)]);
  if (!school || !story) notFound();

  const home = `/${school.slug}`;
  return (
    <StoryView
      story={story}
      storiesPath={`${home}/stories`}
      path={[
        { href: home, label: school.name },
        { href: `${home}/stories`, label: "EkTuk Stories" },
      ]}
    />
  );
}