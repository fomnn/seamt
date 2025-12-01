PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_chapters_table` (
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
INSERT INTO `__new_chapters_table`("id", "course_id", "order", "title", "description", "estimated_time_reading", "created_at", "updated_at") SELECT "id", "course_id", "order", "title", "description", "estimated_time_reading", "created_at", "updated_at" FROM `chapters_table`;--> statement-breakpoint
DROP TABLE `chapters_table`;--> statement-breakpoint
ALTER TABLE `__new_chapters_table` RENAME TO `chapters_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_course_availability_table` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`topic` text NOT NULL,
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_course_availability_table`("id", "status", "topic", "user_id", "course_id", "created_at", "updated_at") SELECT "id", "status", "topic", "user_id", "course_id", "created_at", "updated_at" FROM `course_availability_table`;--> statement-breakpoint
DROP TABLE `course_availability_table`;--> statement-breakpoint
ALTER TABLE `__new_course_availability_table` RENAME TO `course_availability_table`;--> statement-breakpoint
CREATE TABLE `__new_courses_table` (
	`id` text PRIMARY KEY NOT NULL,
	`topic` text NOT NULL,
	`description` text NOT NULL,
	`user_id` text NOT NULL,
	`archived_at` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_courses_table`("id", "topic", "description", "user_id", "archived_at", "created_at", "updated_at") SELECT "id", "topic", "description", "user_id", "archived_at", "created_at", "updated_at" FROM `courses_table`;--> statement-breakpoint
DROP TABLE `courses_table`;--> statement-breakpoint
ALTER TABLE `__new_courses_table` RENAME TO `courses_table`;--> statement-breakpoint
CREATE TABLE `__new_quizzes_table` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`question` text NOT NULL,
	`options` text NOT NULL,
	`answer` text NOT NULL,
	`explanation` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_quizzes_table`("id", "chapter_id", "question", "options", "answer", "explanation", "created_at", "updated_at") SELECT "id", "chapter_id", "question", "options", "answer", "explanation", "created_at", "updated_at" FROM `quizzes_table`;--> statement-breakpoint
DROP TABLE `quizzes_table`;--> statement-breakpoint
ALTER TABLE `__new_quizzes_table` RENAME TO `quizzes_table`;--> statement-breakpoint
CREATE TABLE `__new_sub_chapters_table` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters_table`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_sub_chapters_table`("id", "chapter_id", "title", "content", "created_at", "updated_at") SELECT "id", "chapter_id", "title", "content", "created_at", "updated_at" FROM `sub_chapters_table`;--> statement-breakpoint
DROP TABLE `sub_chapters_table`;--> statement-breakpoint
ALTER TABLE `__new_sub_chapters_table` RENAME TO `sub_chapters_table`;