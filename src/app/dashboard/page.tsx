import type { Metadata } from "next";
import Link from "next/link";
import { canManageSchool } from "@/auth/permissions";
import { requireUser } from "@/auth/user";
import { SchoolShare } from "@/components/dashboard/school-share";
import { getMyChapters, getMySchool } from "@/db/dashboard-queries";
import { SchoolReady } from "@/components/dashboard/school-ready";
import { getSchoolInformation } from "@/db/school-queries";

export const metadata: Metadata = { title: "Dashboard | EkTuk", robots: { index: false } };

const ROLE_NAMES = { admin: "EkTuk admin", lead_teacher: "Lead teacher", teacher: "Teacher" };

export default async function DashboardPage() {
  const user = await requireUser(); // always the first line: no login, no page
  const [chapters, school] = await Promise.all([getMyChapters(), getMySchool()]);
  const isLead = user.role === "lead_teacher" && school !== null;
  const information = isLead ? await getSchoolInformation(school.id) : null;
  const basePath = school ? `/${school.slug}/lessons` : "/stories";

  return (
    <>
      <h1 className="font-heading text-4xl font-bold">Hello, {user.name}</h1>
      <p className="mt-1 text-lg text-slate-600">
        {ROLE_NAMES[user.role]}
        {user.schoolName && `, ${user.schoolName}`}
      </p>

      {school && <SchoolShare {...school} canChangeCode={canManageSchool(user, school.id)} />}
      {information && <SchoolReady school={information} showLink />}

      <h2 className="mt-10 font-heading text-2xl font-bold">
        {user.schoolId ? "Your school's lessons" : "EkTuk Stories"}
      </h2>
      {chapters.length === 0 ? (
        <p className="mt-3 text-lg">Nothing here yet.</p>
      ) : (
        <ul className="mt-4 border-t border-slate-200">
          {chapters.map((chapter) => (
            <li
              key={chapter.id}
              className="flex items-center justify-between gap-4 border-b border-slate-200 py-4"
            >
              <div>
                <p className="text-lg font-bold">
                  {/* A draft has no page yet, so only published ones are links. */}
                  {chapter.status === "published" ? (
                    <Link href={`${basePath}/${chapter.id}`} className="text-brand underline">
                      {chapter.title}
                    </Link>
                  ) : (
                    chapter.title
                  )}
                </p>
                <p className="text-slate-600">
                  {chapter.grade ? `Grade ${chapter.grade}, ${chapter.subject}` : chapter.theme}
                </p>
              </div>
              <p className={chapter.status === "published" ? "text-green-800" : "text-slate-600"}>
                {chapter.status === "published" ? "Published" : "Draft"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}