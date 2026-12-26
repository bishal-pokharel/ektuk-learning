"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { clearAttempts, countAttempt, SCHOOL_CODE_LIMITS } from "@/auth/login-limit";
import { db } from "@/db";
import { schools } from "@/db/schema";
import { forgetSchoolKey, saveSchoolKey } from "./access";
import { cleanCode } from "./code";

// A student writes the school code. Gives back an error, or opens the lessons.
export async function enterSchoolCode(
  slug: string,
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  const code = cleanCode(String(formData.get("code") ?? "").slice(0, 50));
  if (!code) return "Write the code from your teacher.";

  const [school] = await db
    .select({ slug: schools.slug, code: schools.code, accessKey: schools.accessKey })
    .from(schools)
    .where(and(eq(schools.slug, String(slug)), eq(schools.isActive, true)));
  if (!school) return "This school's page is closed.";

  const account = `school:${school.slug}`;
  if (!(await countAttempt(account, SCHOOL_CODE_LIMITS))) {
    return "Too many wrong codes. Please wait 15 minutes, then try again.";
  }
  if (code !== school.code) return "This code is not correct. Ask your teacher for the code.";

  await clearAttempts(account);
  await saveSchoolKey(school.slug, school.accessKey);
  redirect(`/${school.slug}`);
}

// For a shared phone or computer.
export async function forgetSchoolCode(slug: string) {
  await forgetSchoolKey(slug);
  redirect(`/${encodeURIComponent(slug)}`);
}