import type { User } from "./user";

// All the rules about who may do what, in one place. Pages use them to show or hide buttons,
// and actions use the same ones to say yes or no. So the two can never disagree.

type Person = { id: string; role: User["role"]; schoolId: string | null };

// Can see a school's teachers and add new ones.
export function canManageSchool(user: User, schoolId: string) {
  if (user.role === "admin") return true;
  return user.role === "lead_teacher" && user.schoolId === schoolId;
}

// Can remove this person, bring them back, or give them a new password link.
export function canManagePerson(user: User, person: Person) {
  if (person.role === "admin" || !person.schoolId) return false; // nobody manages admins here
  if (user.role === "admin") return true;
  // A lead teacher manages normal teachers of the same school, never another lead teacher.
  return person.role === "teacher" && canManageSchool(user, person.schoolId);
}

// Which roles this user may give to a new person.
export function rolesToGive(user: User): ("teacher" | "lead_teacher")[] {
  return user.role === "admin" ? ["teacher", "lead_teacher"] : ["teacher"];
}
// Can see a school's lessons without writing the school code.
export function canSeeLessons(user: User, schoolId: string) {
  return user.role === "admin" || user.schoolId === schoolId;
}

// Can change, publish or delete this chapter. The EkTuk admin makes EkTuk Stories, and never
// touches a school's lessons. A lead teacher may change every lesson of the school, so the
// lessons of a teacher who left are not stuck. A teacher may change only their own.
export function canEditChapter(
  user: User,
  chapter: { schoolId: string | null; createdBy: string | null },
) {
  if (user.role === "admin") return chapter.schoolId === null;
  if (!user.schoolId || chapter.schoolId !== user.schoolId) return false;
  return user.role === "lead_teacher" || chapter.createdBy === user.id;
}