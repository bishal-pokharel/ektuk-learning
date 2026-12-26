"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { makePasswordLink } from "@/auth/password-link";
import { canManagePerson, canManageSchool, rolesToGive } from "@/auth/permissions";
import { requireUser } from "@/auth/user";
import { db } from "@/db";
import { passwordLinks, sessions, users } from "@/db/schema";
import { isDuplicate, newTeacher, readTyped } from "./new-teacher";

export type LinkState = {
  error?: string;
  typed?: Record<string, string>; // after a mistake: what the person typed, to fill the form again
  name?: string;
  link?: string;
} | null;

const NOT_ALLOWED = "You are not allowed to do this.";

// Adds a teacher to a school, and gives back a link for their first password.
export async function addTeacher(
  schoolId: string,
  _previous: LinkState,
  formData: FormData,
): Promise<LinkState> {
  // 1. Who are you, and may you do this? The school id comes from the browser: don't trust it.
  const user = await requireUser();
  if (!z.uuid().safeParse(schoolId).success || !canManageSchool(user, schoolId)) {
    return { error: NOT_ALLOWED };
  }

  // 2. Is the form correct?
  const typed = readTyped(formData);
  const form = newTeacher
    .extend({ role: z.enum(["teacher", "lead_teacher"]).default("teacher") })
    .safeParse(typed);
  if (!form.success) return { error: form.error.issues[0].message, typed };

  const { name, contact, role } = form.data;
  if (!rolesToGive(user).includes(role)) return { error: NOT_ALLOWED };

  // 3. Save the person and the link together: both, or nothing.
  try {
    const link = await db.transaction(async (tx) => {
      const [person] = await tx
        .insert(users)
        .values({ name, ...contact, role, schoolId })
        .returning({ id: users.id });
      return makePasswordLink(person.id, tx);
    });
    revalidatePath("/dashboard", "layout"); // the list on the page is old now, so load it again
    return { name, link };
  } catch (error) {
    if (isDuplicate(error, "email") || isDuplicate(error, "phone")) {
      return { error: "Someone already uses this email or phone number.", typed };
    }
    throw error; // something unexpected: don't hide it
  }
}

// For a teacher who forgot the password, or lost the first link.
export async function newPasswordLink(personId: string): Promise<LinkState> {
  const person = await findPerson(personId);
  if (!person || !person.isActive) return { error: NOT_ALLOWED };

  const link = await makePasswordLink(person.id);
  return { name: person.name, link };
}

// Removes a teacher, or brings them back. We never delete the row: their lessons need an owner.
export async function setTeacherActive(personId: string, isActive: boolean) {
  const person = await findPerson(personId);
  if (!person) return;

  await db.transaction(async (tx) => {
    await tx.update(users).set({ isActive: isActive === true }).where(eq(users.id, person.id));
    // Log them out everywhere, and stop any link that is still waiting.
    await tx.delete(sessions).where(eq(sessions.userId, person.id));
    await tx.delete(passwordLinks).where(eq(passwordLinks.userId, person.id));
  });
  revalidatePath("/dashboard", "layout");
}

// Finds a person, but only if the logged-in user may manage them.
async function findPerson(personId: string) {
  const user = await requireUser();
  if (!z.uuid().safeParse(personId).success) return null;

  const [person] = await db
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      schoolId: users.schoolId,
      isActive: users.isActive,
    })
    .from(users)
    .where(eq(users.id, personId));

  return person && canManagePerson(user, person) ? person : null;
}