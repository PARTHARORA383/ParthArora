CREATE TABLE "taskboard" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"owner_id" text NOT NULL,
	"position" double precision NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "taskboard_id" uuid;--> statement-breakpoint
CREATE INDEX "category_taskboardId_position_idx" ON "category" ("taskboard_id","position");--> statement-breakpoint
CREATE INDEX "taskboard_ownerId_position_idx" ON "taskboard" ("owner_id","position");--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_taskboard_id_taskboard_id_fkey" FOREIGN KEY ("taskboard_id") REFERENCES "taskboard"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "taskboard" ADD CONSTRAINT "taskboard_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE CASCADE;