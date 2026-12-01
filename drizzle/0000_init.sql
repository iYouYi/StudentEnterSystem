CREATE TABLE `checkins` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`student_no` text NOT NULL,
	`name` text NOT NULL,
	`college` text NOT NULL,
	`major` text NOT NULL,
	`phone` text NOT NULL,
	`dorm_building` text NOT NULL,
	`dorm_room` text NOT NULL,
	`status` text DEFAULT 'checked_in' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `checkins_student_no_unique` ON `checkins` (`student_no`);--> statement-breakpoint
CREATE INDEX `checkins_created_at_idx` ON `checkins` (`created_at`);