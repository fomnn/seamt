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
