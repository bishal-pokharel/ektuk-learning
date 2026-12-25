import "server-only";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { schools, sessions, users } from "@/db/schema";
import { readSessionHash } from "./session";

// Who is logged in? Gives null for a visitor.
// cache() means: if five components ask on the same page, the database is asked only once.
export const getUser = cache(async () => {
  const tokenHash = await readSessionHash();
  if (!tokenHash) return null;

  const [user] = await db
    // Only what pages need. The password hash never leaves the login code.
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      schoolId: users.schoolId,
      schoolName: schools.name,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .leftJoin(schools, eq(schools.id, users.schoolId))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        gt(sessions.expiresAt, new Date()), // not finished
        eq(users.isActive, true), // a removed teacher is out immediately
        or(isNull(users.schoolId), eq(schools.isActive, true)), // so is a closed school
      ),
    );

  return user ?? null;
});

export type User = NonNullable<Awaited<ReturnType<typeof getUser>>>;

// Put this first in every page and action that needs a login.
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

// Only for the EkTuk admin. Others see "not found", so they don't learn that the page exists.
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}