import "server-only";
import { and, asc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { canManageSchool } from "@/auth/permissions";
import { requireAdmin, requireUser } from "@/auth/user";
import { db } from "./index";
import { logoAddress } from "@/schools/logo-address";
import { chapters, schoolLogos, schools, users } from "./schema";

// Every school, for the EkTuk admin.
export async function getSchools() {
  await requireAdmin();

  return db
    .select({
      id: schools.id,
      name: schools.name,
      slug: schools.slug,
      isActive: schools.isActive,
      district: schools.district,
      studentCount: schools.studentCount,
      // $count asks a small question inside the big one: how many rows belong to this school?
      teacherCount: db.$count(users, and(eq(users.schoolId, schools.id), eq(users.isActive, true))),
      // lessonCount: db.$count(chapters, eq(chapters.schoolId, schools.id), isNull(chapters, deletedAt)),
      lessonCount: db.$count(
        chapters,
        and(eq(chapters.schoolId, schools.id), isNull(chapters.deletedAt)),
      ),
    })
    .from(schools)
    .orderBy(asc(schools.name));
}

// The information of one school, with its private parts. For the admin and its lead teacher.
export async function getSchoolInformation(schoolId: string) {
  const user = await requireUser();
  if (!z.uuid().safeParse(schoolId).success || !canManageSchool(user, schoolId)) notFound();

  const [school] = await db
    .select({
      id: schools.id,
      name: schools.name,
      emisCode: schools.emisCode,
      district: schools.district,
      municipality: schools.municipality,
      about: schools.about,
      phone: schools.phone,
      email: schools.email,
      contactName: schools.contactName,
      contactPhone: schools.contactPhone,
      studentCount: schools.studentCount,
      lowestGrade: schools.lowestGrade,
      highestGrade: schools.highestGrade,
      logoVersion: schoolLogos.version,
    })
    .from(schools)
    .leftJoin(schoolLogos, eq(schoolLogos.schoolId, schools.id))
    .where(eq(schools.id, schoolId));
  if (!school) notFound();
  // return school;
    return { ...school, logo: logoAddress(school.id, school.logoVersion) };
}

export type SchoolDetails = Awaited<ReturnType<typeof getSchoolInformation>>;

// One school with its teachers: for the EkTuk admin, or for a lead teacher of that school.
export async function getSchoolWithTeachers(schoolId: string) {
  const user = await requireUser();
  // The id can come from the web address, so check its shape, then check the permission.
  if (!z.uuid().safeParse(schoolId).success || !canManageSchool(user, schoolId)) notFound();

  const [school] = await db
    .select({
      id: schools.id,
      name: schools.name,
      slug: schools.slug,
      code: schools.code,
      isActive: schools.isActive,
    })
    .from(schools)
    .where(eq(schools.id, schoolId));
  if (!school) notFound();

  const teachers = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      role: users.role,
      schoolId: users.schoolId,
      isActive: users.isActive,
      // We say only whether a password exists. The hash itself stays in the database.
      hasPassword: sql<boolean>`${isNotNull(users.passwordHash)}`,
    })
    .from(users)
    .where(eq(users.schoolId, schoolId))
    .orderBy(asc(users.role), asc(users.name)); // lead teachers come first

  return { ...school, teachers };
}

export type Teacher = Awaited<ReturnType<typeof getSchoolWithTeachers>>["teachers"][number];