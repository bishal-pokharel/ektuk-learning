import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ChapterView } from "@/components/chapter-view";
import { getLesson } from "@/db/lesson-queries";
import { getSchoolPage } from "@/schools/access";

type Props = { params: Promise<{ school: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { school, id } = await params;
  const lesson = await getLesson(school, id); // null without the code, so the title stays secret too
  return { title: lesson ? `${lesson.title} | EkTuk` : "EkTuk", robots: { index: false } };
}

export default async function LessonPage({ params }: Props) {
  const { school: slug, id } = await params;
  const school = await getSchoolPage(slug);
  if (!school) notFound();
  if (!school.isOpen) redirect(`/${school.slug}`); // first write the code

  const lesson = await getLesson(slug, id);
  if (!lesson) notFound();

  const home = `/${school.slug}`;
  return (
    <main>
      <ChapterView
        chapter={lesson}
        kind="lesson"
        basePath={`${home}/lessons/${lesson.id}`}
        path={[
          { href: home, label: school.name },
          { href: `${home}?grade=${lesson.grade}#lessons`, label: `Grade ${lesson.grade}` },
        ]}
      />
    </main>
  );
}