import type { Metadata } from "next";
import { requireUser } from "@/auth/user";
import { NewChapterForm } from "@/components/dashboard/new-chapter-form";

export const metadata: Metadata = { title: "New | EkTuk", robots: { index: false } };

export default async function NewChapterPage() {
  const user = await requireUser();
  const isStory = user.schoolId === null;

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-4xl font-bold">{isStory ? "New story" : "New lesson"}</h1>
      <p className="mb-8 mt-1 text-lg text-slate-600">
        It starts as a draft. Students can&apos;t see it until you publish it.
      </p>
      <NewChapterForm isStory={isStory} />
    </div>
  );
}