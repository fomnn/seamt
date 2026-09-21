CREATE TABLE `chapter_progress_table` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`chapter_id` text NOT NULL,
	`completed_at` integer,
	`last_visited_at` integer,
	CONSTRAINT `fk_chapter_progress_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_chapter_progress_table_course_id_courses_table_id_fk` FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_chapter_progress_table_chapter_id_course_chapters_table_id_fk` FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `quiz_attempts_table` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`chapter_id` text NOT NULL,
	`score` integer NOT NULL,
	`total` integer NOT NULL,
	`answers` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_quiz_attempts_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_quiz_attempts_table_course_id_courses_table_id_fk` FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_quiz_attempts_table_chapter_id_course_chapters_table_id_fk` FOREIGN KEY (`chapter_id`) REFERENCES `course_chapters_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_profiles_table` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`user_id` text NOT NULL UNIQUE,
	`bio` text,
	`avatar_url` text,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_profiles_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_profiles_table`(`id`, `name`, `user_id`, `bio`, `avatar_url`, `created_at`, `updated_at`) SELECT `id`, `name`, `user_id`, `bio`, `avatar_url`, `created_at`, `updated_at` FROM `profiles_table`;--> statement-breakpoint
DROP TABLE `profiles_table`;--> statement-breakpoint
ALTER TABLE `__new_profiles_table` RENAME TO `profiles_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;