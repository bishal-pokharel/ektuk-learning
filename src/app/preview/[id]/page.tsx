import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/auth/user";
import { ChapterView } from "@/components/chapter-view";
import { getPreview } from "@/db/dashboard-queries";

export const metadata: Metadata = { title: "Preview | EkTuk", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

// The chapter exactly as students will see it. It uses the same ChapterView as the real page.
export default async function PreviewPage({ params }: Props) {
  const user = await requireUser();
  const chapter = await getPreview((await params).id);
  if (!chapter) notFound();

  const path = [{ href: "/dashboard", label: user.schoolId ? "All lessons" : "All stories" }];
  if (chapter.canEdit) {
    path.push({ href: `/dashboard/lessons/${chapter.id}`, label: "Edit" });
  }

  return (
    <main>
      <ChapterView
        chapter={chapter}
        kind={user.schoolId ? "lesson" : "story"}
        basePath={`/preview/${chapter.id}`}
        path={path}
      />
    </main>
  );
}