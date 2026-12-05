CREATE TABLE `course_generation_chapters_table` (
	`id` text PRIMARY KEY,
	`course_id` text NOT NULL,
	`order` integer NOT NULL,
	`title` text NOT NULL,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`error_message` text,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_course_generation_chapters_table_course_id_courses_table_id_fk` FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `cheatsheet_availability_table` ADD `error_message` text;--> statement-breakpoint
ALTER TABLE `course_availability_table` ADD `error_message` text;--> statement-breakpoint
ALTER TABLE `course_sub_chapters_table` ADD `order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `course_sub_chapters_table`
SET `order` = (
	SELECT ranked.rn FROM (
		SELECT `id`, ROW_NUMBER() OVER (PARTITION BY `chapter_id` ORDER BY `created_at`, `id`) AS rn
		FROM `course_sub_chapters_table`
	) AS ranked
	WHERE ranked.`id` = `course_sub_chapters_table`.`id`
);--> statement-breakpoint
ALTER TABLE `courses_table` ADD `published_at` integer;--> statement-breakpoint
UPDATE `courses_table`
SET `published_at` = COALESCE(`created_at`, CAST(strftime('%s', 'now') AS integer))
WHERE `published_at` IS NULL;--> statement-breakpoint
DELETE FROM `chapter_progress_table`
WHERE `rowid` NOT IN (
	SELECT `rowid` FROM (
		SELECT `rowid`, ROW_NUMBER() OVER (
			PARTITION BY `user_id`, `course_id`, `chapter_id`
			ORDER BY (`completed_at` IS NOT NULL) DESC, `last_visited_at` DESC, `rowid` DESC
		) AS rn
		FROM `chapter_progress_table`
	) WHERE rn = 1
);--> statement-breakpoint
DELETE FROM `course_availability_table`
WHERE `rowid` NOT IN (
	SELECT MAX(`rowid`) FROM `course_availability_table` GROUP BY `course_id`
);--> statement-breakpoint
DELETE FROM `cheatsheet_availability_table`
WHERE `rowid` NOT IN (
	SELECT MAX(`rowid`) FROM `cheatsheet_availability_table` GROUP BY `cheatsheet_id`
);--> statement-breakpoint
CREATE UNIQUE INDEX `chapter_progress_user_course_chapter_unique` ON `chapter_progress_table` (`user_id`,`course_id`,`chapter_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `cheatsheet_availability_cheatsheet_id_unique` ON `cheatsheet_availability_table` (`cheatsheet_id`);--> statement-breakpoint
CREATE INDEX `cheatsheet_availability_user_status_idx` ON `cheatsheet_availability_table` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `cheatsheet_entries_section_id_idx` ON `cheatsheet_section_entries_table` (`section_id`);--> statement-breakpoint
CREATE INDEX `cheatsheet_sections_cheatsheet_id_idx` ON `cheatsheet_sections_table` (`cheatsheet_id`);--> statement-breakpoint
CREATE INDEX `cheatsheets_user_id_idx` ON `cheatsheets_table` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `course_availability_course_id_unique` ON `course_availability_table` (`course_id`);--> statement-breakpoint
CREATE INDEX `course_availability_user_status_idx` ON `course_availability_table` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `course_chapters_course_id_idx` ON `course_chapters_table` (`course_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `course_generation_chapters_course_order_unique` ON `course_generation_chapters_table` (`course_id`,`order`);--> statement-breakpoint
CREATE INDEX `course_generation_chapters_course_id_idx` ON `course_generation_chapters_table` (`course_id`);--> statement-breakpoint
CREATE INDEX `course_quizzes_chapter_id_idx` ON `course_quizzes_table` (`chapter_id`);--> statement-breakpoint
CREATE INDEX `course_sub_chapters_chapter_order_idx` ON `course_sub_chapters_table` (`chapter_id`,`order`);--> statement-breakpoint
CREATE INDEX `courses_user_id_idx` ON `courses_table` (`user_id`);--> statement-breakpoint
CREATE INDEX `courses_public_published_idx` ON `courses_table` (`is_public`,`published_at`);--> statement-breakpoint
CREATE INDEX `quiz_attempts_user_chapter_idx` ON `quiz_attempts_table` (`user_id`,`chapter_id`);--> statement-breakpoint
CREATE INDEX `quiz_attempts_user_course_idx` ON `quiz_attempts_table` (`user_id`,`course_id`);