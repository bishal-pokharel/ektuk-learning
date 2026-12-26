import Link from "next/link";
import type { SchoolDetails } from "@/db/school-queries";
import { checkReady } from "@/schools/information";

type Props = { school: SchoolDetails; showLink?: boolean };

// "School information is 50% ready." Disappears when everything is filled in.
export function SchoolReady({ school, showLink = false }: Props) {
  const { percent, missing } = checkReady(school);
  if (missing.length === 0) return null;

  return (
    <section aria-label="School information" className="mt-6 max-w-3xl">
      <p className="font-bold">School information is {percent}% ready</p>
      <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-lamp" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-slate-600">
        Still missing: {missing.join(", ")}.{" "}
        {showLink && (
          <Link href="/dashboard/school" className="text-brand underline">
            Fill it in
          </Link>
        )}
      </p>
    </section>
  );
}