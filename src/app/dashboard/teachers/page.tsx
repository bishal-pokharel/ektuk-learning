import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/auth/user";
import { AddTeacherForm } from "@/components/dashboard/add-teacher-form";
import { TeacherList } from "@/components/dashboard/teacher-list";
import { getSchoolWithTeachers } from "@/db/school-queries";

export const metadata: Metadata = { title: "Teachers | EkTuk", robots: { index: false } };

// The lead teacher's page. The school comes from the login, never from the address.
export default async function TeachersPage() {
  const user = await requireUser();
  if (!user.schoolId) notFound(); // the EkTuk admin uses the Schools page
  const school = await getSchoolWithTeachers(user.schoolId); // a normal teacher gets "not found"

  return (
    <>
      <h1 className="font-heading text-4xl font-bold">Teachers</h1>
      <p className="mt-1 text-lg text-slate-600">{school.name}</p>

      <section className="mt-8">
        <TeacherList user={user} teachers={school.teachers} />
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-4 font-heading text-2xl font-bold">Add a teacher</h2>
        <AddTeacherForm schoolId={school.id} canAddLead={false} />
      </section>
    </>
  );
}