CREATE TABLE `quizzes_table` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`question` text NOT NULL,
	`options` text NOT NULL,
	`answer` text NOT NULL,
	`explanation` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters_table`(`id`) ON UPDATE no action ON DELETE no action
);
