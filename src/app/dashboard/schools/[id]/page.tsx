import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/auth/user";
import { AddTeacherForm } from "@/components/dashboard/add-teacher-form";
import { SchoolShare } from "@/components/dashboard/school-share";
import { TeacherList } from "@/components/dashboard/teacher-list";
import { getSchoolWithTeachers } from "@/db/school-queries";
import { setSchoolActive } from "@/schools/actions";

export const metadata: Metadata = { title: "School | EkTuk", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default async function SchoolPage({ params }: Props) {
  const user = await requireAdmin();
  const { id } = await params;
  const school = await getSchoolWithTeachers(id);

  return (
    <>
      <Link href="/dashboard/schools" className="text-brand underline">
        Schools
      </Link>
      <h1 className="mt-1 font-heading text-4xl font-bold wrap-anywhere">{school.name}</h1>
      {!school.isActive && (
        <p className="mt-2 text-lg font-bold text-red-800">
          Closed. Its teachers can&apos;t log in.
        </p>
      )}

      <SchoolShare id={school.id} slug={school.slug} code={school.code} canChangeCode />

        <div className="mt-2 flex flex-wrap gap-x-6">
        <Link
          href={`/dashboard/schools/${school.id}/information`}
          className="flex min-h-11 items-center text-brand underline"
        >
          School information
        </Link>
        {/* bind puts the school's id into the action before the form is sent. */}
        <form action={setSchoolActive.bind(null, school.id, !school.isActive)}>
          <button type="submit" className="min-h-11 text-brand underline">
            {school.isActive ? "Close this school" : "Open this school again"}
          </button>
        </form>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 font-heading text-2xl font-bold">Teachers</h2>
        <TeacherList user={user} teachers={school.teachers} />
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-4 font-heading text-2xl font-bold">Add a teacher</h2>
        <AddTeacherForm schoolId={school.id} canAddLead />
      </section>
    </>
  );
}