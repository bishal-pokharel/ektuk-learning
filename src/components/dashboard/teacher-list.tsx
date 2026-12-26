import { canManagePerson } from "@/auth/permissions";
import type { User } from "@/auth/user";
import type { Teacher } from "@/db/school-queries";
import { TeacherButtons } from "./teacher-buttons";

// Used on the lead teacher's page and on the admin's school page.
export function TeacherList({ user, teachers }: { user: User; teachers: Teacher[] }) {
  return (
    <ul className="border-t border-slate-200">
      {teachers.map((teacher) => (
        <li key={teacher.id} className="border-b border-slate-200 py-4">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="min-w-0">
              <p className="text-lg font-bold wrap-anywhere">
                {teacher.name}
                {teacher.id === user.id && " (you)"}
              </p>
              <p className="text-slate-600 wrap-anywhere">
                {teacher.role === "lead_teacher" ? "Lead teacher" : "Teacher"},{" "}
                {teacher.email ?? teacher.phone}
              </p>
            </div>
            <p className={`ml-auto ${teacher.isActive ? "text-slate-600" : "text-red-800"}`}>
              {statusText(teacher)}
            </p>
          </div>
          {canManagePerson(user, teacher) && (
            <TeacherButtons id={teacher.id} name={teacher.name} isActive={teacher.isActive} />
          )}
        </li>
      ))}
    </ul>
  );
}

function statusText(teacher: Teacher) {
  if (!teacher.isActive) return "Removed";
  return teacher.hasPassword ? "Active" : "No password yet";
}