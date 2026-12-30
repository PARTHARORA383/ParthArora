ALTER TABLE "notes" ADD COLUMN "parent_id" uuid;--> statement-breakpoint
CREATE INDEX "notes_parentId_idx" ON "notes" ("parent_id");--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_parent_id_notes_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "notes"("id") ON DELETE CASCADE;