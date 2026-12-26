ALTER TABLE "schools" ADD COLUMN "emis_code" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "district" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "municipality" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "about" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "contact_name" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "contact_phone" text;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "student_count" integer;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "lowest_grade" integer;--> statement-breakpoint
ALTER TABLE "schools" ADD COLUMN "highest_grade" integer;--> statement-breakpoint
ALTER TABLE "schools" ADD CONSTRAINT "schools_emis_code_unique" UNIQUE("emis_code");