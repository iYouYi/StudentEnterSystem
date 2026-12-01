CREATE TABLE `student_tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`student_no` text NOT NULL,
	`task_id` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`completed_at` text,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`student_no`) REFERENCES `students`(`student_no`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `student_tasks_student_task_unique` ON `student_tasks` (`student_no`,`task_id`);--> statement-breakpoint
CREATE INDEX `student_tasks_student_no_idx` ON `student_tasks` (`student_no`);--> statement-breakpoint
CREATE INDEX `student_tasks_status_idx` ON `student_tasks` (`status`);--> statement-breakpoint
CREATE TABLE `students` (
	`student_no` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`college` text NOT NULL,
	`major` text NOT NULL,
	`phone` text NOT NULL,
	`dorm_building` text NOT NULL,
	`dorm_room` text NOT NULL,
	`counselor` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`stage` text NOT NULL,
	`deadline` text,
	`link` text,
	`requires_review` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `tasks_stage_idx` ON `tasks` (`stage`);--> statement-breakpoint
CREATE INDEX `tasks_sort_order_idx` ON `tasks` (`sort_order`);