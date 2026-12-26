import "server-only";
import { and, asc, count, desc, eq, ilike, isNotNull, isNull, ne, type SQL } from "drizzle-orm";
import { wordQuestion } from "@/exercises/content";
import { db } from "./index";
import { chapters, exercises, files, questions } from "./schema";

// The rule for everything public: no school, and published.
const isPublicStory = and(isNull(chapters.schoolId), eq(chapters.status, "published"));

// Where videos and subtitles live. Online it is the file storage address, from FILES_URL.
// If FILES_URL is empty, the files come from the public folder.
const filesUrl = process.env.FILES_URL ?? "";

type StoryFilters = {
  search?: string; // words typed in the search box
  theme?: string; // one theme, e.g. "Culture"
  except?: string; // leave this story out (used for "More stories")
  limit?: number;
};

// EkTuk Stories for cards, newest first. All filters are optional.
export async function getStories({ search, theme, except, limit = 60 }: StoryFilters = {}) {
  return db
    .select({
      id: chapters.id,
      title: chapters.title,
      description: chapters.description,
      theme: chapters.theme,
      coverPath: chapters.coverPath,
      exerciseCount: count(exercises.id),
    })
    .from(chapters)
    .leftJoin(exercises, eq(exercises.chapterId, chapters.id))
    .where(
      and(
        isPublicStory,
        // Drizzle ignores a filter that is undefined, so we only add the ones we were given.
        search ? ilike(chapters.title, `%${escapeLike(search)}%`) : undefined,
        theme ? eq(chapters.theme, theme) : undefined,
        except ? ne(chapters.id, except) : undefined,
      ),
    )
    .groupBy(chapters.id)
    .orderBy(desc(chapters.createdAt))
    .limit(limit);
}

// Every theme that has at least one public story, each once, in A to Z order.
export async function getThemes() {
  const rows = await db
    .selectDistinct({ theme: chapters.theme })
    .from(chapters)
    .where(and(isPublicStory, isNotNull(chapters.theme)))
    .orderBy(asc(chapters.theme));

  return rows.map((row) => row.theme!); // "!" is safe: the query already removed empty themes
}

// One EkTuk Story with its exercises, words and video. Null if it doesn't exist or isn't public.
export function getStory(id: string) {
  return readChapter(id, isPublicStory);
}

// One exercise with its questions, only if its story is public.
export function getExercise(storyId: string, exerciseId: string) {
  return readExercise(storyId, exerciseId, isPublicStory);
}

// Reads any chapter: a story or a school lesson. "rule" says which chapters are allowed, and
// it can't be left out, so nobody can read a private lesson by forgetting it.
export async function readChapter(id: string, rule: SQL | undefined) {
  if (!isUuid(id) || !rule) return null;

  const [chapter] = await db
    .select({
      id: chapters.id,
      title: chapters.title,
      description: chapters.description,
      theme: chapters.theme,
      grade: chapters.grade,
      subject: chapters.subject,
      coverPath: chapters.coverPath,
      learningPoints: chapters.learningPoints,
      talkAbout: chapters.talkAbout,
      links: chapters.links,
      status: chapters.status,
    })
    .from(chapters)
    .where(and(eq(chapters.id, id), rule));

  if (!chapter) return null;

  // Promise.all asks all three questions at the same time, which is faster than one by one.
  const [chapterExercises, wordRows, fileRows] = await Promise.all([
    db
      .select({
        id: exercises.id,
        title: exercises.title,
        marksEach: exercises.marksEach,
        questionCount: count(questions.id),
      })
      .from(exercises)
      .leftJoin(questions, eq(questions.exerciseId, exercises.id))
      .where(eq(exercises.chapterId, chapter.id))
      .groupBy(exercises.id)
      .orderBy(asc(exercises.position)),

    // The words come from the Word meaning exercise, so nobody types them twice.
    db
      .select({ content: questions.content })
      .from(questions)
      .innerJoin(exercises, eq(exercises.id, questions.exerciseId))
      .where(and(eq(exercises.chapterId, chapter.id), eq(exercises.template, "word_meaning")))
      .orderBy(asc(exercises.position), asc(questions.position)),

    db
      .select({
        type: files.type,
        language: files.language,
        path: files.path,
        sizeKb: files.sizeKb,
      })
      .from(files)
      .where(eq(files.chapterId, chapter.id))
      .orderBy(desc(files.sizeKb)), // the biggest video comes first
  ]);

  return {
    ...chapter,
    exercises: chapterExercises,
    words: wordRows.map((row) => wordQuestion.parse(row.content)),
    video: toVideo(fileRows),
  };
}

// Reads one exercise with its questions. The same "rule" decides if its chapter is allowed.
export async function readExercise(chapterId: string, exerciseId: string, rule: SQL | undefined) {
  if (!isUuid(chapterId) || !isUuid(exerciseId) || !rule) return null;

  const [exercise] = await db
    .select({
      title: exercises.title,
      template: exercises.template,
      marksEach: exercises.marksEach,
      chapterTitle: chapters.title,
    })
    .from(exercises)
    .innerJoin(chapters, eq(chapters.id, exercises.chapterId))
    .where(and(eq(exercises.id, exerciseId), eq(chapters.id, chapterId), rule));

  if (!exercise) return null;

  const rows = await db
    .select({ content: questions.content })
    .from(questions)
    .where(eq(questions.exerciseId, exerciseId))
    .orderBy(asc(questions.position));

  return { ...exercise, questions: rows.map((row) => row.content) };
}

export type Chapter = NonNullable<Awaited<ReturnType<typeof readChapter>>>;
export type Exercise = NonNullable<Awaited<ReturnType<typeof readExercise>>>;

type FileRow = Pick<typeof files.$inferSelect, "type" | "language" | "path" | "sizeKb">;

// Turns the list of files into what the player needs. Gives null if there is no video yet.
function toVideo(rows: FileRow[]) {
  const [clear, low] = rows
    .filter((row) => row.type === "video")
    .map((row) => ({ path: filesUrl + row.path, sizeMb: Math.max(1, Math.round(row.sizeKb / 1024)) }));

  if (!clear) return null;

  const subtitles = rows
    .filter((row) => row.type === "subtitle")
    .map((row) => ({ language: row.language ?? "en", path: filesUrl + row.path }))
    .sort((a, b) => a.language.localeCompare(b.language)); // English, then Nepali

  return { ...clear, low: low ?? null, subtitles };
}

// IDs come from the web address, so anyone can type anything there.
function isUuid(value: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

// In a database search, % and _ mean "anything". This makes them normal letters again.
export function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}