-- Every existing board gets its owner as a member with role "owner". Safe to run again.
INSERT INTO "taskboard_member" ("taskboard_id", "user_id", "role")
SELECT t."id", t."owner_id", 'owner'
FROM "taskboard" t
ON CONFLICT ("taskboard_id", "user_id") DO NOTHING;
