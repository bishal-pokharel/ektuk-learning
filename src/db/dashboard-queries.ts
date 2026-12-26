import "server-only";
import { and, count, desc, eq, ilike, isNotNull, isNull, or } from "drizzle-orm";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { canEditChapter } from "@/auth/permissions";
import { requireUser, type User } from "@/auth/user";
import { db } from "./index";
import { escapeLike, readChapter, readExercise } from "./queries";
import { chapters, exercises, files, schools, users } from "./schema";

// What the logged-in person works with. Every function asks "who are you?" by itself. So no page
// can forget the check, and no page can ask for another school.

// The link and code of this teacher's school, to give to students. Null for the EkTuk admin.
export async function getMySchool() {
  const user = await requireUser();
  if (!user.schoolId) return null;

  const [school] = await db
    .select({ id: schools.id, slug: schools.slug, code: schools.code })
    .from(schools)
    .where(eq(schools.id, user.schoolId));
  return school;
}

// The EkTuk admin works with EkTuk Stories, a teacher with the lessons of their own school.
function myChapters(user: User) {
  return user.schoolId ? eq(chapters.schoolId, user.schoolId) : isNull(chapters.schoolId);
}

const PAGE_SIZE = 20;

export type ChapterFilter = "all" | "draft" | "published" | "trash";
type Filters = { filter: ChapterFilter; search: string; page: number };

// One page of the list, last changed first, and how many there are.
export async function getMyChapters({ filter, search, page }: Filters) {
  const user = await requireUser();
  const like = `%${escapeLike(search)}%`;

  const found = and(
    myChapters(user),
    search ? or(ilike(chapters.title, like), ilike(chapters.subject, like)) : undefined,
    filter === "trash" ? isNotNull(chapters.deletedAt) : isNull(chapters.deletedAt),
    filter === "draft" || filter === "published" ? eq(chapters.status, filter) : undefined,
  );

  const [rows, total] = await Promise.all([
    db
      .select({
        id: chapters.id,
        title: chapters.title,
        theme: chapters.theme,
        grade: chapters.grade,
        subject: chapters.subject,
        status: chapters.status,
        updatedAt: chapters.updatedAt,
        schoolId: chapters.schoolId,
        createdBy: chapters.createdBy,
        teacher: users.name,
      })
      .from(chapters)
      .leftJoin(users, eq(users.id, chapters.createdBy))
      .where(found)
      .orderBy(desc(chapters.updatedAt), desc(chapters.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.$count(chapters, found),
  ]);

  return {
    chapters: rows.map((row) => ({ ...row, canEdit: canEditChapter(user, row) })),
    total,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// One chapter for the edit page. Anyone who may not change it gets "not found".
export async function getChapterToEdit(id: string) {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) notFound();

  const [chapter] = await db
    .select({
      id: chapters.id,
      schoolId: chapters.schoolId,
      createdBy: chapters.createdBy,
      title: chapters.title,
      description: chapters.description,
      grade: chapters.grade,
      subject: chapters.subject,
      theme: chapters.theme,
      learningPoints: chapters.learningPoints,
      talkAbout: chapters.talkAbout,
      links: chapters.links,
      status: chapters.status,
      version: chapters.version,
    })
    .from(chapters)
    .where(and(eq(chapters.id, id), isNull(chapters.deletedAt)));
  if (!chapter || !canEditChapter(user, chapter)) notFound();

  return { ...chapter, ...(await countParts(chapter.id)) };
}

export type ChapterToEdit = Awaited<ReturnType<typeof getChapterToEdit>>;

// How many exercises and videos a chapter has. It gives only two numbers and checks nobody, so
// call it only after you know that this person may see the chapter.
export async function countParts(chapterId: string) {
  const [[{ exerciseCount }], [{ videoCount }]] = await Promise.all([
    db
      .select({ exerciseCount: count() })
      .from(exercises)
      .where(eq(exercises.chapterId, chapterId)),
    db
      .select({ videoCount: count() })
      .from(files)
      .where(and(eq(files.chapterId, chapterId), eq(files.type, "video"))),
  ]);
  return { exerciseCount, videoCount };
}

// The chapter as students will see it, drafts too. Every teacher of the school may look.
// cache(): the frame and the page both ask, but the database is asked only once.
export const getPreview = cache(async (id: string) => {
  const user = await requireUser();
  const chapter = await readChapter(id, and(myChapters(user), isNull(chapters.deletedAt)));
  if (!chapter) return null;

  const [owner] = await db
    .select({ schoolId: chapters.schoolId, createdBy: chapters.createdBy })
    .from(chapters)
    .where(eq(chapters.id, chapter.id));
  return { ...chapter, canEdit: owner !== undefined && canEditChapter(user, owner) };
});

export async function getExercisePreview(id: string, exerciseId: string) {
  const user = await requireUser();
  return readExercise(id, exerciseId, and(myChapters(user), isNull(chapters.deletedAt)));
}