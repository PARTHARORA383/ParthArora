CREATE TABLE "taskboard_invite" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"taskboard_id" uuid NOT NULL,
	"email" text NOT NULL,
	"role" text NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"invited_by" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"accepted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "taskboard_member" (
	"taskboard_id" uuid,
	"user_id" text,
	"role" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "taskboard_member_pkey" PRIMARY KEY("taskboard_id","user_id")
);
--> statement-breakpoint
CREATE INDEX "taskboard_invite_taskboardId_idx" ON "taskboard_invite" ("taskboard_id");--> statement-breakpoint
CREATE INDEX "taskboard_member_userId_idx" ON "taskboard_member" ("user_id");--> statement-breakpoint
ALTER TABLE "taskboard_invite" ADD CONSTRAINT "taskboard_invite_taskboard_id_taskboard_id_fkey" FOREIGN KEY ("taskboard_id") REFERENCES "taskboard"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "taskboard_invite" ADD CONSTRAINT "taskboard_invite_invited_by_user_id_fkey" FOREIGN KEY ("invited_by") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "taskboard_member" ADD CONSTRAINT "taskboard_member_taskboard_id_taskboard_id_fkey" FOREIGN KEY ("taskboard_id") REFERENCES "taskboard"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "taskboard_member" ADD CONSTRAINT "taskboard_member_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;