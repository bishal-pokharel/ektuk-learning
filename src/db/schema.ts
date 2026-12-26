import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  customType,
} from "drizzle-orm/pg-core";

// ---------- Fixed lists: the database refuses any other value ----------

export const userRole = pgEnum("user_role", ["admin", "lead_teacher", "teacher"]);
export const chapterStatus = pgEnum("chapter_status", ["draft", "published"]);
export const language = pgEnum("language", ["ne", "en", "mai", "taj"]); // Nepali, English, Maithili, Tamang
export const fileType = pgEnum("file_type", ["video", "pdf", "ppt", "subtitle", "image"]);
export const template = pgEnum("template", [
  "quiz",
  "word_meaning",
  "fill_blank",
  "match",
  "true_false",
  "put_in_order",
  "label_picture",
  "sort_groups",
]);
// Two random ids together: far too long to guess.
export const newAccessKey = sql`gen_random_uuid()::text || gen_random_uuid()::text`;

// ---------- 1. Schools ----------

export const schools = pgTable("schools", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // the link name: ektuk-learning.com/abc-school
  code: text("code").notNull(), // the school code students type once
  emisCode: text("emis_code").unique(), // the government's number for this school
  district: text("district"),
  municipality: text("municipality"),
  about: text("about"),
  phone: text("phone"), // shown to students and parents
  email: text("email"), // shown to students and parents
  contactName: text("contact_name"), // private: who EkTuk calls
  contactPhone: text("contact_phone"), // private
  studentCount: integer("student_count"), // private
  lowestGrade: integer("lowest_grade"), // private
  highestGrade: integer("highest_grade"), // private
  storageLimitMb: integer("storage_limit_mb").notNull().default(10240), // 10 GB
  aiLessonLimit: integer("ai_lesson_limit").notNull().default(20), // each month
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
   // A long random key. A browser gets it after a correct code, and shows it on every visit.
  // The database makes it, so every old and new school has one.
  accessKey: text("access_key").notNull().default(newAccessKey),
});

// ---------- 2. Users: EkTuk admin and teachers. Students have no account ----------

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id").references(() => schools.id), // empty only for the EkTuk admin
    name: text("name").notNull(),
    email: text("email").unique(),
    phone: text("phone").unique(),
    passwordHash: text("password_hash"), // never the password itself. Empty = can't log in yet
    role: userRole("role").notNull().default("teacher"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("users_school_idx").on(t.schoolId),
    check("users_have_contact", sql`${t.email} is not null or ${t.phone} is not null`),
    check("teachers_have_school", sql`(${t.role} = 'admin') = (${t.schoolId} is null)`),
  ],
);

// ---------- 3. Chapters: school empty = EkTuk Story, school set = School Lesson ----------

export const chapters = pgTable(
  "chapters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id").references(() => schools.id),
    createdBy: uuid("created_by").references(() => users.id),
    title: text("title").notNull(),
    description: text("description"),
    grade: integer("grade"), // School Lessons
    subject: text("subject"), // School Lessons
    theme: text("theme"), // EkTuk Stories
    coverPath: text("cover_path"), // the picture, e.g. /covers/bandipur.svg
    learningPoints: text("learning_points").array(), // a list: what the student will learn
    talkAbout: text("talk_about"), // a question to discuss in class or at home
    status: chapterStatus("status").notNull().default("draft"),
    shareCode: text("share_code").unique(), // opens only this chapter
    // Related pages: a YouTube video, a book, E-Pustakalaya. Saved as a list in one box.
    links: jsonb("links").$type<{ title: string; url: string }[]>().notNull().default([]),
    // Goes up by 1 with every save. It shows if two people edit the same chapter together.
    version: integer("version").notNull().default(1),
    deletedAt: timestamp("deleted_at", { withTimezone: true }), // set = in the trash
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("chapters_school_idx").on(t.schoolId),
    check("grade_1_to_10", sql`${t.grade} between 1 and 10`),
    check(
      "lessons_have_grade_and_subject",
      sql`${t.schoolId} is null or (${t.grade} is not null and ${t.subject} is not null)`,
    ),
  ],
);

// ---------- 4. Files: we store where the file is, never the file itself ----------

export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chapterId: uuid("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    type: fileType("type").notNull(),
    language: language("language"),
    path: text("path").notNull(),
    sizeKb: integer("size_kb").notNull(), // used for the storage limit
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("files_chapter_idx").on(t.chapterId)],
);

// ---------- 5. Scenes: the pictures of an AI lesson, in order ----------

export const scenes = pgTable(
  "scenes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chapterId: uuid("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    prompt: text("prompt"), // what the teacher asked the AI for
    imagePath: text("image_path"),
  },
  (t) => [unique("one_scene_per_position").on(t.chapterId, t.position)],
);

// ---------- 6. Scene languages: the words and voice of one scene in one language ----------

export const sceneLanguages = pgTable(
  "scene_languages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sceneId: uuid("scene_id")
      .notNull()
      .references(() => scenes.id, { onDelete: "cascade" }),
    language: language("language").notNull(),
    words: text("words").notNull(),
    voicePath: text("voice_path"),
  },
  (t) => [unique("one_language_per_scene").on(t.sceneId, t.language)],
);

// ---------- 7. Exercises: one exercise uses one template ----------

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chapterId: uuid("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    template: template("template").notNull(),
    title: text("title").notNull(),
    position: integer("position").notNull(),
    marksEach: integer("marks_each").notNull().default(1),
  },
  (t) => [unique("one_exercise_per_position").on(t.chapterId, t.position)],
);

// ---------- 8. Questions: up to 10 in each exercise ----------

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    content: jsonb("content").notNull(), // its shape depends on the template
  },
  (t) => [
    unique("one_question_per_position").on(t.exerciseId, t.position),
    check("up_to_10_questions", sql`${t.position} between 1 and 10`),
  ],
);

// ---------- 9. Sessions: one row for each browser where someone is logged in ----------

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(), // the real token is only in the browser's cookie
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

// ---------- 10. Login attempts: used to stop people who guess passwords ----------

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountHash: text("account_hash").notNull(), // which email or phone was typed
    ipHash: text("ip_hash").notNull(), // which internet connection it came from
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("login_attempts_account_idx").on(t.accountHash, t.createdAt),
    index("login_attempts_ip_idx").on(t.ipHash, t.createdAt),
  ],
);

// ---------- 11. Password links: a teacher opens one, once, to choose a password ----------

export const passwordLinks = pgTable("password_links", {
  // One link for each person. A new link replaces the old one.
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(), // the real token is only in the link
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// ---------- 12. School logos ----------

// PostgreSQL's type for a file is "bytea". Drizzle has no ready one, so we describe it here.
const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

// In its own table, so a list of schools never loads pictures by accident.
export const schoolLogos = pgTable("school_logos", {
  schoolId: uuid("school_id")
    .primaryKey()
    .references(() => schools.id, { onDelete: "cascade" }),
  image: bytea("image").notNull(), // always small, always WebP
  version: text("version").notNull(), // changes with every new picture
});