CREATE TABLE `cheatsheet_availability_table` (
	`id` text PRIMARY KEY,
	`status` text NOT NULL,
	`topic` text NOT NULL,
	`is_public` integer DEFAULT false NOT NULL,
	`user_id` text NOT NULL,
	`cheatsheet_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_cheatsheet_availability_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `cheatsheet_section_entries_table` (
	`id` text PRIMARY KEY,
	`section_id` text NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_cheatsheet_section_entries_table_section_id_cheatsheet_sections_table_id_fk` FOREIGN KEY (`section_id`) REFERENCES `cheatsheet_sections_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `cheatsheet_sections_table` (
	`id` text PRIMARY KEY,
	`cheatsheet_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`order` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_cheatsheet_sections_table_cheatsheet_id_cheatsheets_table_id_fk` FOREIGN KEY (`cheatsheet_id`) REFERENCES `cheatsheets_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `cheatsheets_table` (
	`id` text PRIMARY KEY,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_cheatsheets_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `course_availability_table` (
	`id` text PRIMARY KEY,
	`status` text NOT NULL,
	`topic` text NOT NULL,
	`is_public` integer DEFAULT false NOT NULL,
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_course_availability_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `course_chapters_table` (
	`id` text PRIMARY KEY,
	`course_id` text NOT NULL,
	`order` integer NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`estimated_time_reading` integer,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_course_chapters_table_course_id_courses_table_id_fk` FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `course_quizzes_table` (
	`id` text PRIMARY KEY,
	`chapter_id` text NOT NULL,
	`question` text NOT NULL,
	`options` text NOT NULL,
	`answer` text NOT NULL,
	`explanation` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_course_quizzes_table_chapter_id_course_chapters_table_id_fk` FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `course_sub_chapters_table` (
	`id` text PRIMARY KEY,
	`chapter_id` text NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_course_sub_chapters_table_chapter_id_course_chapters_table_id_fk` FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `courses_table` (
	`id` text PRIMARY KEY,
	`topic` text NOT NULL,
	`description` text NOT NULL,
	`is_public` integer DEFAULT false NOT NULL,
	`user_id` text NOT NULL,
	`archived_at` integer,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_courses_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `users_table` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`email` text NOT NULL UNIQUE,
	`password` text NOT NULL,
	`archived_at` integer,
	`created_at` integer,
	`updated_at` integer
);
