-- Give every existing user a first taskboard, and move each of their categories onto it.
-- Safe to run more than once: users who already have a board and categories that already have one are skipped.
-- Categories with no owner (user_id IS NULL) are left without a board on purpose; they are dealt with separately.

INSERT INTO "taskboard" ("name", "owner_id", "position")
SELECT 'Board one', u."id", 1
FROM "user" u
WHERE NOT EXISTS (SELECT 1 FROM "taskboard" t WHERE t."owner_id" = u."id");
--> statement-breakpoint
UPDATE "category" c
SET "taskboard_id" = t."id"
FROM "taskboard" t
WHERE c."taskboard_id" IS NULL
  AND c."user_id" IS NOT NULL
  AND t."owner_id" = c."user_id";
