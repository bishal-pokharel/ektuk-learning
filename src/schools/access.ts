import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { canSeeLessons } from "@/auth/permissions";
import { getUser } from "@/auth/user";
import { db } from "@/db";
import { schoolLogos, schools } from "@/db/schema";
import { logoAddress } from "./logo-address";

const isOnline = process.env.NODE_ENV === "production";
const COOKIE = isOnline ? "__Secure-ektuk-school" : "ektuk-school";
const HALF_YEAR = 180 * 24 * 60 * 60; // seconds

// The school of this address, and whether this visitor may see its lessons.
// Null if there is no such school, or it is closed.
export const getSchoolPage = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null; // can't be a school, so don't ask the database
  const key = (await cookies()).get(COOKIE)?.value ?? "";

  const [school] = await db
    .select({
      id: schools.id,
      name: schools.name,
      slug: schools.slug,
      // Only what everyone may see. The contact person and student numbers are never read here.
      district: schools.district,
      municipality: schools.municipality,
      about: schools.about,
      phone: schools.phone,
      email: schools.email,
      logoVersion: schoolLogos.version, // null if there is no logo
      // The database compares the keys and answers yes or no. The real key stays there.
      hasKey: sql<boolean>`${eq(schools.accessKey, key)}`,
    })
    .from(schools)
    .leftJoin(schoolLogos, eq(schoolLogos.schoolId, schools.id))
    .where(and(eq(schools.slug, slug), eq(schools.isActive, true)));
  if (!school) return null;

  // Teachers of this school don't need the code.
  const user = await getUser();
  const isTeacher = user !== null && canSeeLessons(user, school.id);

    return {
    ...school,
    logo: logoAddress(school.id, school.logoVersion),
    isTeacher,
    isOpen: school.hasKey || isTeacher,
  };
});

// The browser sends this cookie only for addresses that start with /abc-school.
// So one phone can keep the keys of two schools, and they never mix.
export async function saveSchoolKey(slug: string, accessKey: string) {
  (await cookies()).set(COOKIE, accessKey, {
    httpOnly: true,
    secure: isOnline,
    sameSite: "lax",
    path: `/${slug}`,
    maxAge: HALF_YEAR,
  });
}

export async function forgetSchoolKey(slug: string) {
  (await cookies()).set(COOKIE, "", {
    httpOnly: true,
    secure: isOnline,
    path: `/${slug}`,
    maxAge: 0,
  });
}