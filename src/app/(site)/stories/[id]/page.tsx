import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryView } from "@/components/story-view";
import { getStory } from "@/db/queries";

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

  const path = [{ href: "/#stories", label: "Stories" }];
  if (story.theme) {
    path.push({ href: `/?theme=${encodeURIComponent(story.theme)}#stories`, label: story.theme });
  }

  return <StoryView story={story} storiesPath="/stories" path={path} />;
}