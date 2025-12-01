ALTER TABLE `chapters_table` RENAME TO `course_chapters_table`;--> statement-breakpoint
ALTER TABLE `quizzes_table` RENAME TO `course_quizzes_table`;--> statement-breakpoint
ALTER TABLE `sub_chapters_table` RENAME TO `course_sub_chapters_table`;--> statement-breakpoint
CREATE TABLE `cheatsheet_section_entries_table` (
	`id` text PRIMARY KEY NOT NULL,
	`section_id` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`section_id`) REFERENCES `cheatsheet_sections_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `cheatsheet_sections_table` (
	`id` text PRIMARY KEY NOT NULL,
	`cheatsheet_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`cheatsheet_id`) REFERENCES `cheatsheets_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `cheatsheets_table` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_course_chapters_table` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`order` integer NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`estimated_time_reading` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_course_chapters_table`("id", "course_id", "order", "title", "description", "estimated_time_reading", "created_at", "updated_at") SELECT "id", "course_id", "order", "title", "description", "estimated_time_reading", "created_at", "updated_at" FROM `course_chapters_table`;--> statement-breakpoint
DROP TABLE `course_chapters_table`;--> statement-breakpoint
ALTER TABLE `__new_course_chapters_table` RENAME TO `course_chapters_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_course_quizzes_table` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`question` text NOT NULL,
	`options` text NOT NULL,
	`answer` text NOT NULL,
	`explanation` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_course_quizzes_table`("id", "chapter_id", "question", "options", "answer", "explanation", "created_at", "updated_at") SELECT "id", "chapter_id", "question", "options", "answer", "explanation", "created_at", "updated_at" FROM `course_quizzes_table`;--> statement-breakpoint
DROP TABLE `course_quizzes_table`;--> statement-breakpoint
ALTER TABLE `__new_course_quizzes_table` RENAME TO `course_quizzes_table`;--> statement-breakpoint
CREATE TABLE `__new_course_sub_chapters_table` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_course_sub_chapters_table`("id", "chapter_id", "title", "content", "created_at", "updated_at") SELECT "id", "chapter_id", "title", "content", "created_at", "updated_at" FROM `course_sub_chapters_table`;--> statement-breakpoint
DROP TABLE `course_sub_chapters_table`;--> statement-breakpoint
ALTER TABLE `__new_course_sub_chapters_table` RENAME TO `course_sub_chapters_table`;