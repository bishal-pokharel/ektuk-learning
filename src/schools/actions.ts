"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { makePasswordLink } from "@/auth/password-link";
import { canManageSchool } from "@/auth/permissions";
import { requireAdmin, requireUser } from "@/auth/user";
import { db } from "@/db";
import { newAccessKey, schools, users } from "@/db/schema";
import type { LinkState } from "@/teachers/actions";
import { isDuplicate, newTeacher, readTyped } from "@/teachers/new-teacher";
import { district, emisCode, schoolInformation, schoolName } from "./information";

// A school's page will be ektuk-learning.com/abc-school, so a school can't take the name
// of one of our own pages.
const OUR_PAGES = [
  "admin", "api", "about", "contact", "covers", "dashboard", "help", "login", "logos", "logout",
  "preview", "schools", "set-password", "settings", "stories", "videos",
];

const newSchool = newTeacher.extend({
  schoolName,
  district,
  emisCode,
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The link can have only a to z, numbers and single dashes.")
    .min(3, "The link is too short.")
    .max(40, "The link is too long.")
    .refine((slug) => !OUR_PAGES.includes(slug), "EkTuk uses this link. Choose another one."),
});

// Adds a school and its lead teacher together.
export async function addSchool(_previous: LinkState, formData: FormData): Promise<LinkState> {
  await requireAdmin();

  const typed = readTyped(formData);
  const form = newSchool.safeParse(typed);
  if (!form.success) return { error: form.error.issues[0].message, typed };
  const { schoolName, slug, district, emisCode, name, contact } = form.data;

  try {
    // Without a transaction, a mistake in step 2 would leave a school with no teacher.
    const link = await db.transaction(async (tx) => {
      const [school] = await tx
        .insert(schools)
        .values({ name: schoolName, slug, district, emisCode, code: makeCode() })
        .returning({ id: schools.id });
      const [lead] = await tx
        .insert(users)
        .values({ name, ...contact, role: "lead_teacher", schoolId: school.id })
        .returning({ id: users.id });
      return makePasswordLink(lead.id, tx);
    });
    revalidatePath("/dashboard", "layout");
    return { name, link };
  } catch (error) {
    if (isDuplicate(error, "emis")) return { error: "Another school already has this EMIS code.", typed };
    if (isDuplicate(error, "slug")) return { error: "Another school already uses this link.", typed };
    if (isDuplicate(error, "email") || isDuplicate(error, "phone")) {
      return { error: "Someone already uses this email or phone number.", typed };
    }
    throw error;
  }
}

export type SaveState = {
  error?: string;
  typed?: Record<string, string>;
  isSaved?: boolean;
} | null;

// Saves the school information. For the EkTuk admin, and for a lead teacher of this school.
export async function saveSchoolInformation(
  schoolId: string,
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const user = await requireUser();
  if (!z.uuid().safeParse(schoolId).success || !canManageSchool(user, schoolId)) {
    return { error: "You are not allowed to do this." };
  }

  // The name and the EMIS code are only for the EkTuk admin. If a lead teacher sends them by
  // hand, they are thrown away.
  const typed = readTyped(formData);
  const form = schoolInformation.safeParse(typed);
  const onlyAdmin = z.object({ schoolName, emisCode }).safeParse(typed);
  if (!form.success) return { error: form.error.issues[0].message, typed };
  if (user.role === "admin" && !onlyAdmin.success) {
    return { error: onlyAdmin.error.issues[0].message, typed };
  }

  const adminValues =
    user.role === "admin" && onlyAdmin.success
      ? { name: onlyAdmin.data.schoolName, emisCode: onlyAdmin.data.emisCode }
      : {};

  try {
    await db
      .update(schools)
      .set({ ...form.data, ...adminValues })
      .where(eq(schools.id, schoolId));
  } catch (error) {
    if (isDuplicate(error, "emis")) {
      return { error: "Another school already has this EMIS code.", typed };
    }
    throw error;
  }
  revalidatePath("/dashboard", "layout");
  return { isSaved: true };
}

// Closing a school logs out all its teachers at once, because getUser() checks it every time.
export async function setSchoolActive(schoolId: string, isActive: boolean) {
  await requireAdmin();
  if (!z.uuid().safeParse(schoolId).success) return;
  await db.update(schools).set({ isActive: isActive === true }).where(eq(schools.id, schoolId));
  revalidatePath("/dashboard", "layout");
}

// If the school code has spread too far, a new one replaces it. The key changes too, so every
// browser that used the old code must write the new one.
export async function changeSchoolCode(schoolId: string) {
  const user = await requireUser();
  if (!z.uuid().safeParse(schoolId).success || !canManageSchool(user, schoolId)) return;
  await db
    .update(schools)
    .set({ code: makeCode(), accessKey: newAccessKey })
    .where(eq(schools.id, schoolId));
  revalidatePath("/dashboard", "layout");
}

// randomInt is safe for secrets. Math.random() is not: its numbers can be predicted.
function makeCode() {
  return String(randomInt(10_000_000, 100_000_000)); // always 8 numbers
}