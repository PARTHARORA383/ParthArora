import "dotenv/config"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { after, before, describe, it } from "node:test"
import { eq, inArray } from "drizzle-orm"
import ApiError from "../src/common/utils/error.js"
import { createDb, type Db } from "../src/db/index.js"
import { categoriesTable, notesTable, taskboardMembersTable, taskboardsTable, user as userTable } from "../src/db/schema.js"
import NotesService from "../src/taskboard/notes/notes.service.js"
import { createNoteSchema, MAX_SUBTASKS_PER_NOTE, updateNoteSchema } from "../src/taskboard/notes/notes.types.js"

describe("Note subtasks validation schemas", () => {
    const validCategoryId = randomUUID()
    const validSubtaskId = randomUUID()

    it("accepts an empty note title (the UI shows a placeholder) but still requires subtask titles", () => {
        const emptyNote = createNoteSchema.safeParse({ categoryId: validCategoryId, title: "", position: 1 })
        assert.equal(emptyNote.success, true)

        const emptyUpdate = updateNoteSchema.safeParse({ title: "   " })
        assert.equal(emptyUpdate.success, true)

        const emptySubtask = updateNoteSchema.safeParse({
            title: "Parent",
            version: 1,
            subtasks: [{ id: validSubtaskId, title: "", position: 1 }],
        })
        assert.equal(emptySubtask.success, false)
    })

    it("rejects duplicate subtask IDs on update", () => {
        const parsed = updateNoteSchema.safeParse({
            title: "Parent",
            subtasks: [
                { id: validSubtaskId, title: "One", position: 1 },
                { id: validSubtaskId, title: "Two", position: 2 },
            ],
        })
        assert.equal(parsed.success, false)
    })

    it("rejects nested subtasks on create and update", () => {
        const createParsed = createNoteSchema.safeParse({
            categoryId: validCategoryId,
            title: "Parent",
            position: 1,
            subtasks: [
                {
                    title: "Child",
                    position: 1,
                    subtasks: [{ title: "Grandchild", position: 1 }],
                },
            ],
        })
        assert.equal(createParsed.success, false)

        const updateParsed = updateNoteSchema.safeParse({
            title: "Parent",
            subtasks: [
                {
                    id: validSubtaskId,
                    title: "Child",
                    position: 1,
                    subtasks: [],
                },
            ],
        })
        assert.equal(updateParsed.success, false)
    })

    it("enforces max subtask count and invalid deadline formats", () => {
        const tooMany = Array.from({ length: MAX_SUBTASKS_PER_NOTE + 1 }, (_, i) => ({
            title: `Subtask ${i + 1}`,
            position: i + 1,
        }))

        assert.equal(
            createNoteSchema.safeParse({
                categoryId: validCategoryId,
                title: "Parent",
                position: 1,
                subtasks: tooMany,
            }).success,
            false,
        )

        assert.equal(
            updateNoteSchema.safeParse({
                title: "Parent",
                deadline: "not-a-date",
            }).success,
            false,
        )
    })

    it("strips untrusted parentId and categoryId fields from subtask payloads", () => {
        const parsed = createNoteSchema.parse({
            categoryId: validCategoryId,
            title: "Parent",
            position: 1,
            subtasks: [
                {
                    title: "Child",
                    position: 1,
                    parentId: randomUUID(),
                    categoryId: randomUUID(),
                    userId: "attacker",
                },
            ],
        })

        assert.equal(parsed.subtasks?.length, 1)
        const child = parsed.subtasks![0] as Record<string, unknown>
        assert.equal("parentId" in child, false)
        assert.equal("categoryId" in child, false)
        assert.equal("userId" in child, false)
    })
})

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL)

describe("Note subtasks service integration", { skip: !hasDatabaseUrl }, () => {
    let db: Db
    let client: Awaited<ReturnType<typeof createDb>>["client"]

    const userAId = `test-user-a-${randomUUID()}`
    const userBId = `test-user-b-${randomUUID()}`
    let catA1Id: string
    let catA2Id: string
    let catB1Id: string

    before(async () => {
        const conn = await createDb(process.env.DATABASE_URL!)
        db = conn.db
        client = conn.client

        await db.insert(userTable).values([
            { id: userAId, name: "User A", email: `${userAId}@example.test` },
            { id: userBId, name: "User B", email: `${userBId}@example.test` },
        ])

        // Each user owns one taskboard (and is its owner member); access to notes goes through it.
        const [boardA, boardB] = await db
            .insert(taskboardsTable)
            .values([
                { name: "A", ownerId: userAId, position: 1 },
                { name: "B", ownerId: userBId, position: 1 },
            ])
            .returning()
        await db.insert(taskboardMembersTable).values([
            { taskboardId: boardA!.id, userId: userAId, role: "owner" },
            { taskboardId: boardB!.id, userId: userBId, role: "owner" },
        ])

        const [catA1, catA2, catB1] = await db
            .insert(categoriesTable)
            .values([
                { userId: userAId, taskboardId: boardA!.id, title: "A Todo", position: 1 },
                { userId: userAId, taskboardId: boardA!.id, title: "A Done", position: 2 },
                { userId: userBId, taskboardId: boardB!.id, title: "B Todo", position: 1 },
            ])
            .returning()

        catA1Id = catA1!.id
        catA2Id = catA2!.id
        catB1Id = catB1!.id
    })

    after(async () => {
        if (db) {
            await db.delete(userTable).where(inArray(userTable.id, [userAId, userBId]))
        }
        if (client) {
            await client.end()
        }
    })

    // Every PUT that touches content/subtasks needs the current version.
    async function update(userId: string, id: string, input: Parameters<typeof NotesService.updateNote>[3]) {
        const [row] = await db.select().from(notesTable).where(eq(notesTable.id, id))
        return NotesService.updateNote(db, userId, id, { version: row?.version, ...input })
    }

    it("1. creates a note without subtasks", async () => {
        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Solo note",
            content: "# Solo",
            position: 1,
        })

        assert.equal(created.title, "Solo note")
        assert.equal(created.parentId, null)
        assert.deepEqual(created.subtasks, [])
    })

    it("2-11. creates note with 5 subtasks, fetches, edits, adds, deletes, reorders, and handles completion cascades", async () => {
        // 2. Create a note with 5 subtasks
        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Build task management app",
            content: "# Project\nBuild a task management application.",
            deadline: "2026-12-25T18:00:00.000Z",
            position: 2,
            subtasks: [
                { title: "Step 1", content: "", done: false, deadline: null, position: 1 },
                { title: "Step 2", content: "Details 2", done: false, deadline: "2026-12-20T18:00:00.000Z", position: 2 },
                { title: "Step 3", content: "", done: false, deadline: null, position: 3 },
                { title: "Step 4", content: "", done: false, deadline: null, position: 4 },
                { title: "Step 5", content: "", done: false, deadline: null, position: 5 },
            ],
        })

        assert.equal(created.subtasks.length, 5)
        assert.ok(created.subtasks.every((s) => s.parentId === created.id && s.categoryId === catA1Id))

        // 3. Fetch notes and verify all subtasks are returned under parent, not top-level
        const fetched = await NotesService.getNotesByCategory(db, userAId, catA1Id)
        assert.equal(fetched.length, 2) // Only the 2 parent notes, never the 5 subtasks
        const fetchedParent = fetched.find((n) => n.id === created.id)!
        assert.equal(fetchedParent.subtasks.length, 5)
        assert.deepEqual(
            fetchedParent.subtasks.map((s) => s.title),
            ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
        )

        // 4. Edit parent Markdown content
        const afterParentEdit = await update(userAId, created.id, {
            title: created.title,
            content: "# Updated project description",
            deadline: "2026-12-28T18:00:00.000Z",
            subtasks: fetchedParent.subtasks.map((s) => ({
                id: s.id,
                title: s.title,
                content: s.content,
                done: s.done,
                deadline: s.deadline ? s.deadline.toISOString() : null,
                position: s.position,
            })),
        })
        assert.equal(afterParentEdit.content, "# Updated project description")
        // Verify untouched subtasks kept identical updatedAt (were not rewritten)
        assert.equal(
            afterParentEdit.subtasks[0]!.updatedAt.getTime(),
            fetchedParent.subtasks[0]!.updatedAt.getTime(),
        )

        // 5. Add a new subtask and save
        const afterAdd = await update(userAId, created.id, {
            title: afterParentEdit.title,
            subtasks: [
                ...afterParentEdit.subtasks.map((s) => ({
                    id: s.id,
                    title: s.title,
                    done: s.done,
                    position: s.position,
                })),
                { title: "Step 6", content: "New", done: false, position: 6 },
            ],
        })
        assert.equal(afterAdd.subtasks.length, 6)
        const step6 = afterAdd.subtasks.find((s) => s.title === "Step 6")!
        assert.ok(step6.id)
        // Existing subtasks kept same IDs and same updatedAt
        assert.equal(afterAdd.subtasks[0]!.id, created.subtasks[0]!.id)
        assert.equal(
            afterAdd.subtasks[0]!.updatedAt.getTime(),
            created.subtasks[0]!.updatedAt.getTime(),
        )

        // 6. Edit an existing subtask and save
        const afterSubtaskEdit = await update(userAId, created.id, {
            title: afterAdd.title,
            subtasks: afterAdd.subtasks.map((s, idx) =>
                idx === 0
                    ? { id: s.id, title: "Step 1 (edited)", content: "Updated details", done: s.done, position: s.position }
                    : { id: s.id, title: s.title, done: s.done, position: s.position },
            ),
        })
        assert.equal(afterSubtaskEdit.subtasks[0]!.title, "Step 1 (edited)")
        assert.equal(afterSubtaskEdit.subtasks[0]!.content, "Updated details")
        // Untouched sibling Step 2 was not rewritten
        assert.equal(
            afterSubtaskEdit.subtasks[1]!.updatedAt.getTime(),
            created.subtasks[1]!.updatedAt.getTime(),
        )

        // 7. Delete a subtask (Step 5) and save
        const withoutStep5 = afterSubtaskEdit.subtasks.filter((s) => s.title !== "Step 5")
        const afterDelete = await update(userAId, created.id, {
            title: afterSubtaskEdit.title,
            subtasks: withoutStep5.map((s) => ({
                id: s.id,
                title: s.title,
                done: s.done,
                position: s.position,
            })),
        })
        assert.equal(afterDelete.subtasks.length, 5)
        assert.equal(afterDelete.subtasks.some((s) => s.title === "Step 5"), false)

        // 8. Reorder subtasks (reverse order) and save
        const reversed = afterDelete.subtasks.slice().reverse()
        const afterReorder = await update(userAId, created.id, {
            title: afterDelete.title,
            subtasks: reversed.map((s, idx) => ({
                id: s.id,
                title: s.title,
                done: s.done,
                position: idx + 1,
            })),
        })
        assert.deepEqual(
            afterReorder.subtasks.map((s) => s.id),
            reversed.map((s) => s.id),
        )

        // 9. Complete a single subtask -> parent stays incomplete
        const afterSingleDone = await update(userAId, created.id, {
            title: afterReorder.title,
            done: false,
            subtasks: afterReorder.subtasks.map((s, idx) => ({
                id: s.id,
                title: s.title,
                done: idx === 0 ? true : s.done,
                position: s.position,
            })),
        })
        assert.equal(afterSingleDone.done, false)
        assert.equal(afterSingleDone.subtasks[0]!.done, true)
        assert.equal(afterSingleDone.subtasks[1]!.done, false)

        // 10. Complete parent -> all subtasks marked completed atomically
        const afterParentComplete = await update(userAId, created.id, {
            title: afterSingleDone.title,
            done: true,
            subtasks: afterSingleDone.subtasks.map((s) => ({
                id: s.id,
                title: s.title,
                done: s.done,
                position: s.position,
            })),
        })
        assert.equal(afterParentComplete.done, true)
        assert.ok(afterParentComplete.subtasks.every((s) => s.done === true))

        // 11. Reopen parent -> every subtask is reopened too
        const afterReopen = await update(userAId, created.id, {
            title: afterParentComplete.title,
            done: false,
            subtasks: afterParentComplete.subtasks.map((s) => ({
                id: s.id,
                title: s.title,
                done: s.done,
                position: s.position,
            })),
        })
        assert.equal(afterReopen.done, false)
        assert.ok(afterReopen.subtasks.every((s) => s.done === false))

        // 11b. A done-only update (the card toggle) cascades both ways as well
        const completedAgain = await update(userAId, created.id, { done: true })
        assert.ok(completedAgain.subtasks.every((s) => s.done === true))
        const reopenedAgain = await update(userAId, created.id, { done: false })
        assert.equal(reopenedAgain.done, false)
        assert.ok(reopenedAgain.subtasks.every((s) => s.done === false))
    })

    it("12-14. enforces parent/user ownership and rolls back transaction on failure", async () => {
        const parent1 = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Parent 1",
            position: 10,
            subtasks: [{ title: "P1 Sub", position: 1 }],
        })
        const parent2 = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Parent 2",
            position: 11,
            subtasks: [{ title: "P2 Sub", position: 1 }],
        })
        const foreignNote = await NotesService.createNote(db, userBId, {
            categoryId: catB1Id,
            title: "User B Parent",
            position: 1,
            subtasks: [{ title: "B Sub", position: 1 }],
        })

        // 12. Attempt to update a subtask belonging to another parent
        await assert.rejects(
            () =>
                update(userAId, parent1.id, {
                    title: "Parent 1 hacked",
                    subtasks: [
                        { id: parent2.subtasks[0]!.id, title: "Stolen", position: 1 },
                    ],
                }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )

        // Verify Parent 1 title rolled back to original ("Parent 1")
        const [p1Row] = await db.select().from(notesTable).where(eq(notesTable.id, parent1.id))
        assert.equal(p1Row!.title, "Parent 1")

        // 13. Cross-user access attempts
        await assert.rejects(
            () => NotesService.getNotesByCategory(db, userBId, catA1Id),
            (err: unknown) => err instanceof ApiError && err.status === 404,
        )
        await assert.rejects(
            () => update(userBId, parent1.id, { title: "Cross-user" }),
            (err: unknown) => err instanceof ApiError && err.status === 404,
        )
        await assert.rejects(
            () => NotesService.deleteNote(db, userBId, parent1.id),
            (err: unknown) => err instanceof ApiError && err.status === 404,
        )
        await assert.rejects(
            () =>
                update(userAId, parent1.id, {
                    title: "Parent 1",
                    subtasks: [{ id: foreignNote.subtasks[0]!.id, title: "Cross-user sub", position: 1 }],
                }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )

        // 14. Forced transaction failure rolls back parent update & subtask delete
        const originalSubId = parent1.subtasks[0]!.id
        await assert.rejects(
            () =>
                update(userAId, parent1.id, {
                    title: "Should rollback",
                    subtasks: [
                        // Valid subtask deleted by omission, id owned by another user triggers failure mid-tx
                        { id: foreignNote.subtasks[0]!.id, title: "Foreign", position: 1 },
                    ],
                }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )

        const afterRollback = await NotesService.getNotesByCategory(db, userAId, catA1Id)
        const restoredP1 = afterRollback.find((n) => n.id === parent1.id)!
        assert.equal(restoredP1.title, "Parent 1")
        assert.equal(restoredP1.subtasks.length, 1)
        assert.equal(restoredP1.subtasks[0]!.id, originalSubId)
    })

    it("15. supports cross-category moves, reordering, direct-subtask guard, and cascade delete", async () => {
        const parent = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Movable parent",
            position: 20,
            subtasks: [
                { title: "Child A", position: 1 },
                { title: "Child B", position: 2 },
            ],
        })
        const childId = parent.subtasks[0]!.id

        // Direct update/delete/reorder on a subtask ID is rejected
        await assert.rejects(
            () => update(userAId, childId, { title: "Direct edit" }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )
        await assert.rejects(
            () => NotesService.deleteNote(db, userAId, childId),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )
        await assert.rejects(
            () => NotesService.reorderNote(db, userAId, childId, { prevPosition: 1 }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )

        // Cross-category move inherits categoryId onto subtasks
        const moved = await update(userAId, parent.id, {
            categoryId: catA2Id,
        })
        assert.equal(moved.categoryId, catA2Id)
        assert.ok(moved.subtasks.every((s) => s.categoryId === catA2Id))

        // Reorder parent note works cleanly
        const reordered = await NotesService.reorderNote(db, userAId, parent.id, {
            prevPosition: 5,
            nextPosition: 15,
        })
        assert.equal(reordered.position, 10)

        // Delete parent cascades to subtasks
        await NotesService.deleteNote(db, userAId, parent.id)
        const remainingChildren = await db
            .select()
            .from(notesTable)
            .where(eq(notesTable.parentId, parent.id))
        assert.equal(remainingChildren.length, 0)
    })

    it("16. accepts client-generated ids, derives order from the document, and strips block data", async () => {
        const a = randomUUID()
        const b = randomUUID()
        const block = (id: string, title: string) =>
            `<div data-type="subtask" data-subtask-id="${id}" data-done="false">${title}</div>`

        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Inline doc",
            position: 30,
            content: `<h1>Heading</h1>${block(b, "Second in array")}<p>text</p>${block(a, "First in array")}`,
            subtasks: [
                { id: a, title: "A", position: 1 },
                { id: b, title: "B", position: 2 },
            ],
        })

        // Document order wins over array order / positions.
        assert.deepEqual(created.subtasks.map((s) => s.id), [b, a])
        assert.deepEqual(created.subtasks.map((s) => s.position), [1, 2])
        // Block data is stripped from the stored document: only references remain.
        assert.equal(created.content!.includes("Second in array"), false)
        assert.ok(created.content!.includes(`data-subtask-id="${b}"`))

        // Reordering the blocks and adding a new client-id block in one PUT.
        const c = randomUUID()
        const next = await update(userAId, created.id, {
            content: `${block(c, "C")}${block(a, "A")}${block(b, "B")}`,
            subtasks: [
                { id: a, title: "A" },
                { id: b, title: "B" },
                { id: c, title: "C" },
            ],
        })
        assert.deepEqual(next.subtasks.map((s) => s.id), [c, a, b])
    })

    it("17. rejects documents that do not match the submitted subtasks", async () => {
        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Mismatch",
            position: 31,
        })
        const a = randomUUID()
        const ghost = randomUUID()
        await assert.rejects(
            () =>
                update(userAId, created.id, {
                    content: `<div data-type="subtask" data-subtask-id="${ghost}"></div>`,
                    subtasks: [{ id: a, title: "A" }],
                }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )
    })

    it("18. enforces version checks (409 on stale, 400 when missing)", async () => {
        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Versioned",
            position: 32,
            subtasks: [{ title: "Keep me", position: 1 }],
        })
        assert.equal(created.version, 1)

        await assert.rejects(
            () => NotesService.updateNote(db, userAId, created.id, { subtasks: [] }),
            (err: unknown) => err instanceof ApiError && err.status === 400,
        )

        const saved = await NotesService.updateNote(db, userAId, created.id, {
            version: 1,
            title: "Versioned 2",
            subtasks: created.subtasks.map((s) => ({ id: s.id, title: s.title })),
        })
        assert.equal(saved.version, 2)

        // A stale editor (still on version 1) must not delete the subtask.
        await assert.rejects(
            () => NotesService.updateNote(db, userAId, created.id, { version: 1, subtasks: [] }),
            (err: unknown) => err instanceof ApiError && err.status === 409,
        )
        const [stillThere] = await db.select().from(notesTable).where(eq(notesTable.parentId, created.id))
        assert.ok(stillThere)

        // Partial updates (no content/subtasks) don't need a version but still bump it.
        const toggled = await NotesService.updateNote(db, userAId, created.id, { done: true })
        assert.equal(toggled.version, 3)
        assert.ok(toggled.subtasks.every((s) => s.done))
    })

    it("19. an omitted subtask deadline keeps the stored deadline", async () => {
        const created = await NotesService.createNote(db, userAId, {
            categoryId: catA1Id,
            title: "Deadlines",
            position: 33,
            subtasks: [{ title: "Dated", deadline: "2026-12-20T18:00:00.000Z", position: 1 }],
        })
        const sub = created.subtasks[0]!
        const parsed = updateNoteSchema.parse({ version: 1, subtasks: [{ id: sub.id, title: "Dated (renamed)" }] })
        const after = await NotesService.updateNote(db, userAId, created.id, parsed)
        assert.equal(after.subtasks[0]!.title, "Dated (renamed)")
        assert.equal(after.subtasks[0]!.deadline?.toISOString(), "2026-12-20T18:00:00.000Z")
    })
})
