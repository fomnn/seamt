CREATE TABLE `cheatsheet_generation_sections_table` (
	`id` text PRIMARY KEY,
	`cheatsheet_id` text NOT NULL,
	`order` integer NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`entries` text,
	`source_chapter_id` text,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`error_message` text,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_cheatsheet_generation_sections_table_cheatsheet_id_cheatsheet_availability_table_cheatsheet_id_fk` FOREIGN KEY (`cheatsheet_id`) REFERENCES `cheatsheet_availability_table`(`cheatsheet_id`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `cheatsheet_availability_table` ADD `source_course_id` text;--> statement-breakpoint
ALTER TABLE `cheatsheet_availability_table` ADD `generated_title` text;--> statement-breakpoint
ALTER TABLE `cheatsheet_availability_table` ADD `generated_description` text;--> statement-breakpoint
ALTER TABLE `cheatsheets_table` ADD `source_course_id` text REFERENCES courses_table(id) ON DELETE SET NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `cheatsheet_generation_sections_cheatsheet_order_unique` ON `cheatsheet_generation_sections_table` (`cheatsheet_id`,`order`);--> statement-breakpoint
CREATE INDEX `cheatsheet_generation_sections_cheatsheet_id_idx` ON `cheatsheet_generation_sections_table` (`cheatsheet_id`);