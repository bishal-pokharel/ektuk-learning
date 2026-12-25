CREATE TYPE "public"."chapter_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."file_type" AS ENUM('video', 'pdf', 'ppt', 'subtitle', 'image');--> statement-breakpoint
CREATE TYPE "public"."language" AS ENUM('ne', 'en', 'mai', 'taj');--> statement-breakpoint
CREATE TYPE "public"."template" AS ENUM('quiz', 'word_meaning', 'fill_blank', 'match', 'true_false', 'put_in_order', 'label_picture', 'sort_groups');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'lead_teacher', 'teacher');--> statement-breakpoint
CREATE TABLE "chapters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid,
	"created_by" uuid,
	"title" text NOT NULL,
	"description" text,
	"grade" integer,
	"subject" text,
	"theme" text,
	"status" "chapter_status" DEFAULT 'draft' NOT NULL,
	"share_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapters_share_code_unique" UNIQUE("share_code"),
	CONSTRAINT "grade_1_to_10" CHECK ("chapters"."grade" between 1 and 10),
	CONSTRAINT "lessons_have_grade_and_subject" CHECK ("chapters"."school_id" is null or ("chapters"."grade" is not null and "chapters"."subject" is not null))
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chapter_id" uuid NOT NULL,
	"template" "template" NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL,
	"marks_each" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "one_exercise_per_position" UNIQUE("chapter_id","position")
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chapter_id" uuid NOT NULL,
	"type" "file_type" NOT NULL,
	"language" "language",
	"path" text NOT NULL,
	"size_kb" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"content" jsonb NOT NULL,
	CONSTRAINT "one_question_per_position" UNIQUE("exercise_id","position"),
	CONSTRAINT "up_to_10_questions" CHECK ("questions"."position" between 1 and 10)
);
--> statement-breakpoint
CREATE TABLE "scene_languages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"language" "language" NOT NULL,
	"words" text NOT NULL,
	"voice_path" text,
	CONSTRAINT "one_language_per_scene" UNIQUE("scene_id","language")
);
--> statement-breakpoint
CREATE TABLE "scenes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chapter_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"prompt" text,
	"image_path" text,
	CONSTRAINT "one_scene_per_position" UNIQUE("chapter_id","position")
);
--> statement-breakpoint
CREATE TABLE "schools" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"code" text NOT NULL,
	"storage_limit_mb" integer DEFAULT 10240 NOT NULL,
	"ai_lesson_limit" integer DEFAULT 20 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "schools_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"school_id" uuid,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"role" "user_role" DEFAULT 'teacher' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_phone_unique" UNIQUE("phone"),
	CONSTRAINT "users_have_contact" CHECK ("users"."email" is not null or "users"."phone" is not null),
	CONSTRAINT "teachers_have_school" CHECK (("users"."role" = 'admin') = ("users"."school_id" is null))
);
--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_languages" ADD CONSTRAINT "scene_languages_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_school_id_schools_id_fk" FOREIGN KEY ("school_id") REFERENCES "public"."schools"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chapters_school_idx" ON "chapters" USING btree ("school_id");--> statement-breakpoint
CREATE INDEX "files_chapter_idx" ON "files" USING btree ("chapter_id");--> statement-breakpoint
CREATE INDEX "users_school_idx" ON "users" USING btree ("school_id");