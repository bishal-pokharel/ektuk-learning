import "server-only";
import { and, asc, count, eq } from "drizzle-orm";
import { getSchoolPage } from "@/schools/access";
import { db } from "./index";
import { readChapter, readExercise } from "./queries";
import { chapters, exercises } from "./schema";

// Everything students can read from a school. Each function first asks: may this visitor see
// this school's lessons? So a page can't show a private lesson by mistake.

// The rule: only this school, and only published.
function publishedLessonsOf(schoolId: string) {
  return and(eq(chapters.schoolId, schoolId), eq(chapters.status, "published"));
}

export async function getLessons(slug: string) {
  const school = await getSchoolPage(slug);
  if (!school?.isOpen) return [];

  return db
    .select({
      id: chapters.id,
      title: chapters.title,
      description: chapters.description,
      grade: chapters.grade,
      subject: chapters.subject,
      coverPath: chapters.coverPath,
      exerciseCount: count(exercises.id),
    })
    .from(chapters)
    .leftJoin(exercises, eq(exercises.chapterId, chapters.id))
    .where(publishedLessonsOf(school.id))
    .groupBy(chapters.id)
    .orderBy(asc(chapters.grade), asc(chapters.subject), asc(chapters.createdAt))
    .limit(1000);
}

export async function getLesson(slug: string, lessonId: string) {
  const school = await getSchoolPage(slug);
  if (!school?.isOpen) return null;
  return readChapter(lessonId, publishedLessonsOf(school.id));
}

export async function getLessonExercise(slug: string, lessonId: string, exerciseId: string) {
  const school = await getSchoolPage(slug);
  if (!school?.isOpen) return null;
  return readExercise(lessonId, exerciseId, publishedLessonsOf(school.id));
}