PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users_table` (
	`id` text PRIMARY KEY,
	`email` text NOT NULL UNIQUE,
	`password` text,
	`oauth_provider` text,
	`archived_at` integer,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
INSERT INTO `__new_users_table`(`id`, `email`, `password`, `oauth_provider`, `archived_at`, `created_at`, `updated_at`) SELECT `id`, `email`, `password`, `oauth_provider`, `archived_at`, `created_at`, `updated_at` FROM `users_table`;--> statement-breakpoint
DROP TABLE `users_table`;--> statement-breakpoint
ALTER TABLE `__new_users_table` RENAME TO `users_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;