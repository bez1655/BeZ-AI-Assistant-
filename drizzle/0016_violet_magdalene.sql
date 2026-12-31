CREATE TABLE `folders` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text DEFAULT 'folder' NOT NULL,
	`color` text DEFAULT '#00F5D4' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_system` integer DEFAULT false NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `folders_id_unique` ON `folders` (`id`);--> statement-breakpoint
ALTER TABLE `messages` ADD `routing_meta` text;--> statement-breakpoint
ALTER TABLE `topics` ADD `folder_id` text REFERENCES folders(id);--> statement-breakpoint
ALTER TABLE `topics` ADD `is_favorite` integer DEFAULT false;--> statement-breakpoint
ALTER TABLE `topics` ADD `category` text;--> statement-breakpoint
CREATE INDEX `idx_topics_folder_id` ON `topics` (`folder_id`);