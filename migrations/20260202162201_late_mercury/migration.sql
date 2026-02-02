CREATE TABLE "cheatsheet_availability_table" (
	"id" uuid PRIMARY KEY,
	"status" text NOT NULL,
	"topic" text NOT NULL,
	"user_id" uuid NOT NULL,
	"cheatsheet_id" uuid NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "cheatsheet_section_entries_table" (
	"id" uuid PRIMARY KEY,
	"section_id" uuid NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"order" integer NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "cheatsheet_sections_table" (
	"id" uuid PRIMARY KEY,
	"cheatsheet_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"order" integer NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "cheatsheets_table" (
	"id" uuid PRIMARY KEY,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "course_availability_table" (
	"id" uuid PRIMARY KEY,
	"status" text NOT NULL,
	"topic" text NOT NULL,
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "course_chapters_table" (
	"id" uuid PRIMARY KEY,
	"course_id" uuid NOT NULL,
	"order" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"estimated_time_reading" integer,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "course_quizzes_table" (
	"id" uuid PRIMARY KEY,
	"chapter_id" uuid NOT NULL,
	"question" text NOT NULL,
	"options" text[] NOT NULL,
	"answer" text NOT NULL,
	"explanation" text NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "course_sub_chapters_table" (
	"id" uuid PRIMARY KEY,
	"chapter_id" uuid NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "courses_table" (
	"id" uuid PRIMARY KEY,
	"topic" text NOT NULL,
	"description" text NOT NULL,
	"user_id" uuid NOT NULL,
	"archived_at" timestamp,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "users_table" (
	"id" uuid PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"password" text NOT NULL,
	"archived_at" timestamp,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "cheatsheet_availability_table" ADD CONSTRAINT "cheatsheet_availability_table_user_id_users_table_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "cheatsheet_section_entries_table" ADD CONSTRAINT "cheatsheet_section_entries_table_RLbq1BpUuxvd_fkey" FOREIGN KEY ("section_id") REFERENCES "cheatsheet_sections_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "cheatsheet_sections_table" ADD CONSTRAINT "cheatsheet_sections_table_wvpNNGSph4iC_fkey" FOREIGN KEY ("cheatsheet_id") REFERENCES "cheatsheets_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "cheatsheets_table" ADD CONSTRAINT "cheatsheets_table_user_id_users_table_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "course_availability_table" ADD CONSTRAINT "course_availability_table_user_id_users_table_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "course_chapters_table" ADD CONSTRAINT "course_chapters_table_course_id_courses_table_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "course_quizzes_table" ADD CONSTRAINT "course_quizzes_table_chapter_id_course_chapters_table_id_fkey" FOREIGN KEY ("chapter_id") REFERENCES "course_chapters_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "course_sub_chapters_table" ADD CONSTRAINT "course_sub_chapters_table_ttiX5T1LCXyO_fkey" FOREIGN KEY ("chapter_id") REFERENCES "course_chapters_table"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "courses_table" ADD CONSTRAINT "courses_table_user_id_users_table_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users_table"("id") ON DELETE CASCADE;