import type { Metadata } from "next";
import { logout } from "@/auth/actions";
import { requireUser } from "@/auth/user";
import { getMyChapters } from "@/db/dashboard-queries";

export const metadata: Metadata = { title: "Dashboard | EkTuk", robots: { index: false } };

const ROLE_NAMES = { admin: "EkTuk admin", lead_teacher: "Lead teacher", teacher: "Teacher" };

export default async function DashboardPage() {
  const user = await requireUser(); // always the first line: no login, no page
  const chapters = await getMyChapters();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-bold">Hello, {user.name}</h1>
          <p className="mt-1 text-lg text-slate-600">
            {ROLE_NAMES[user.role]}
            {user.schoolName && `, ${user.schoolName}`}
          </p>
        </div>
        {/* A form, not a link. The browser may open links early to save time,
            and that would log the teacher out by accident. */}
        <form action={logout}>
          <button type="submit" className="min-h-11 rounded-lg border border-slate-400 px-5 font-bold">
            Log out
          </button>
        </form>
      </div>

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
                <p className="text-lg font-bold">{chapter.title}</p>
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
    </main>
  );
}