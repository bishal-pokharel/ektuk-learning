import Link from "next/link";
import { ChapterStatus } from "@/components/dashboard/chapter-status";
import { getPreview } from "@/db/dashboard-queries";

type Props = { children: React.ReactNode; params: Promise<{ id: string }> };

// A thin bar above the preview, so a teacher never mistakes it for the real page.
export default async function PreviewLayout({ children, params }: Props) {
  const chapter = await getPreview((await params).id);

  return (
    <>
      {chapter && (
        <div className="bg-navy text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-6 py-2">
            <p className="font-bold">Preview</p>
            <ChapterStatus status={chapter.status} />
            <Link href="/dashboard" className="ml-auto flex min-h-11 items-center underline">
              Back to the dashboard
            </Link>
          </div>
        </div>
      )}
      {children}
    </>
  );
}