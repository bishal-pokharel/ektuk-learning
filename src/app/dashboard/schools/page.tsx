import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/auth/user";
import { AddSchoolForm } from "@/components/dashboard/add-school-form";
import { getSchools } from "@/db/school-queries";

export const metadata: Metadata = { title: "Schools | EkTuk", robots: { index: false } };

export default async function SchoolsPage() {
  await requireAdmin();
  const schools = await getSchools();
  const students = schools.reduce((sum, school) => sum + (school.studentCount ?? 0), 0);
  const districts = new Set(schools.map((school) => school.district).filter(Boolean)).size;

  return (
    <>
      <h1 className="font-heading text-4xl font-bold">Schools</h1>
      {schools.length > 0 && (
        // toLocaleString writes 12500 as 12,500
        <p className="mt-1 text-lg text-slate-600">
          {schools.length} {schools.length === 1 ? "school" : "schools"},{" "}
          {students.toLocaleString("en")} students, {districts}{" "}
          {districts === 1 ? "district" : "districts"}
        </p>
      )}
      {schools.length === 0 ? (
        <p className="mt-4 text-lg">No schools yet. Add the first one below.</p>
      ) : (
        <ul className="mt-6 border-t border-slate-200">
          {schools.map((school) => (
            <li key={school.id} className="border-b border-slate-200">
              <Link
                href={`/dashboard/schools/${school.id}`}
                className="flex flex-wrap items-center justify-between gap-x-6 py-4 hover:text-brand"
              >
                <span className="min-w-0">
                  <span className="block text-lg font-bold wrap-anywhere">{school.name}</span>
                  <span className="block text-slate-600">
                    /{school.slug}
                    {school.district && `, ${school.district}`}
                  </span>
                </span>
                <span className="text-slate-600">
                  {school.teacherCount} {school.teacherCount === 1 ? "teacher" : "teachers"},{" "}
                  {school.lessonCount} {school.lessonCount === 1 ? "lesson" : "lessons"}
                  {!school.isActive && <span className="font-bold text-red-800">, closed</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-4 font-heading text-2xl font-bold">Add a school</h2>
        <AddSchoolForm />
      </section>
    </>
  );
}