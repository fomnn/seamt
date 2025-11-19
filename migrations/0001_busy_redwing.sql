CREATE TABLE `course_availability_table` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`course_id` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses_table`(`id`) ON UPDATE no action ON DELETE no action
);
