CREATE TABLE `profiles_table` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`user_id` text NOT NULL,
	`bio` text,
	`avatar_url` text,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_profiles_table_user_id_users_table_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `cheatsheets_table` ADD `is_public` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users_table` DROP COLUMN `name`;