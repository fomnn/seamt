PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_course_availability_table` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`topic` text NOT NULL,
	`user_id` text NOT NULL,
	`course_id` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users_table`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_course_availability_table`("id", "status", "topic", "user_id", "course_id", "created_at", "updated_at") SELECT "id", "status", "topic", "user_id", "course_id", "created_at", "updated_at" FROM `course_availability_table`;--> statement-breakpoint
DROP TABLE `course_availability_table`;--> statement-breakpoint
ALTER TABLE `__new_course_availability_table` RENAME TO `course_availability_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;