"use server";

import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { canEditChapter } from "@/auth/permissions";
import { getUser, requireUser } from "@/auth/user";
import { db } from "@/db";
import { countParts } from "@/db/dashboard-queries";
import { chapters } from "@/db/schema";
import { readTyped } from "@/teachers/new-teacher";
import { MAX_LINKS } from "./lists";
import { checkParts, lessonDetails, newLesson, newStory, storyDetails } from "./rules";

const NOT_ALLOWED = "You are not allowed to do this.";
const MAX_LESSONS = 1000; // for one school. Stops a stolen account from filling the database

export type ChapterState = {
  error?: string;
  message?: string; // good news, e.g. "Published."
  isSaved?: boolean;
  typed?: Record<string, string>; // after a mistake: what the person typed
} | null;

// Starts a new chapter as a draft, then opens it. The school comes from the login, so nobody
// can add a lesson to another school.
export async function createChapter(
  _previous: ChapterState,
  formData: FormData,
): Promise<ChapterState> {
  const user = await requireUser();
  const typed = readTyped(formData);
  const form = (user.schoolId ? newLesson : newStory).safeParse(typed);
  if (!form.success) return { error: form.error.issues[0].message, typed };

  if (user.schoolId) {
    const lessonCount = await db.$count(chapters, eq(chapters.schoolId, user.schoolId));
    if (lessonCount >= MAX_LESSONS) {
      return { error: `Your school already has ${MAX_LESSONS} lessons. Please ask EkTuk.`, typed };
    }
  }

  const [chapter] = await db
    .insert(chapters)
    .values({ ...form.data, schoolId: user.schoolId, createdBy: user.id })
    .returning({ id: chapters.id });

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/lessons/${chapter.id}`);
}

// Saves the form. The button that was pressed says what to do with the chapter after that.
export async function saveChapter(
  chapterId: string,
  version: number, // the version this person started from
  _previous: ChapterState,
  formData: FormData,
): Promise<ChapterState> {
  const typed = readTyped(formData);

  // Not requireUser(): it would jump to the login page, and an hour of writing would be lost.
  const user = await getUser();
  if (!user) {
    return {
      error: "You are logged out. Log in again in a new tab, then come back here and press Save.",
      typed,
    };
  }

  const chapter = await findChapter(chapterId, "active");
  if (!chapter) return { error: NOT_ALLOWED, typed };

  const rules = chapter.schoolId ? lessonDetails : storyDetails;
  const form = rules.safeParse({ ...typed, links: readLinks(formData) });
  if (!form.success) return { error: form.error.issues[0].message, typed };

  // Is it good enough for students?
  const button = formData.get("button");
  const isLive = chapter.status === "published";
  const wantsLive = button === "publish" || (isLive && button !== "unpublish");
  const missing = checkParts({ ...form.data, ...(await countParts(chapter.id)) })
    .filter((part) => !part.isDone)
    .map((part) => part.name)
    .join(" and ");

  if (isLive && wantsLive && missing) {
    return { error: `Students can see this now, so it still needs ${missing}. Nothing was saved.`, typed };
  }
  const status = wantsLive && !missing ? "published" : "draft";

  // "version" is part of the search. If someone else saved first, the number is different,
  // no row is found, and their work is not lost.
  const [saved] = await db
    .update(chapters)
    .set({ ...form.data, status, version: sql`${chapters.version} + 1` })
    .where(
      and(
        eq(chapters.id, chapter.id),
        eq(chapters.version, Number(version) || 0),
        isNull(chapters.deletedAt),
      ),
    )
    .returning({ id: chapters.id });

  if (!saved) {
    return {
      error:
        "Someone else changed this while you were writing. Open it in a new tab to see their version. Your words are still here to copy.",
      typed,
    };
  }

  revalidatePath("/dashboard", "layout");
  if (wantsLive && missing) {
    return { isSaved: true, error: `Saved as a draft. To publish it, add ${missing}.` };
  }
  if (status === "draft") {
    return { isSaved: true, message: "Saved as a draft. Students can't see it." };
  }
  return {
    isSaved: true,
    message: isLive ? "Saved. Students see the new version now." : "Published. Students can see it now.",
  };
}

// Puts a chapter in the trash. Students can't open it from this moment, because it also
// becomes a draft. Nothing is really deleted, so a mistake can be repaired.
export async function moveToTrash(chapterId: string) {
  await requireUser();
  const chapter = await findChapter(chapterId, "active");
  if (chapter) {
    await db
      .update(chapters)
      .set({ deletedAt: new Date(), status: "draft", version: sql`${chapters.version} + 1` })
      .where(eq(chapters.id, chapter.id));
    revalidatePath("/dashboard", "layout");
  }
  redirect("/dashboard");
}

// Takes it out again, as a draft.
export async function restoreChapter(chapterId: string) {
  await requireUser();
  const chapter = await findChapter(chapterId, "trash");
  if (!chapter) return;
  await db
    .update(chapters)
    .set({ deletedAt: null, version: sql`${chapters.version} + 1` })
    .where(eq(chapters.id, chapter.id));
  revalidatePath("/dashboard", "layout");
}

// Finds a chapter, but only if the logged-in person may change it.
async function findChapter(chapterId: string, place: "active" | "trash") {
  const user = await getUser();
  if (!user || !z.uuid().safeParse(chapterId).success) return null;

  const [chapter] = await db
    .select({
      id: chapters.id,
      schoolId: chapters.schoolId,
      createdBy: chapters.createdBy,
      status: chapters.status,
    })
    .from(chapters)
    .where(
      and(
        eq(chapters.id, chapterId),
        place === "trash" ? isNotNull(chapters.deletedAt) : isNull(chapters.deletedAt),
      ),
    );
  return chapter && canEditChapter(user, chapter) ? chapter : null;
}

// Each link has two boxes: a name and an address. The form sends them as two lists in the same
// order. A row with two empty boxes is skipped.
function readLinks(formData: FormData) {
  const titles = formData.getAll("linkTitle").slice(0, MAX_LINKS + 1);
  const urls = formData.getAll("linkUrl");
  return titles
    .map((title, i) => ({ title: String(title), url: String(urls[i] ?? "") }))
    .filter(({ title, url }) => title.trim() || url.trim());
}