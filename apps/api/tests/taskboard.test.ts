import "dotenv/config"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { after, before, describe, it } from "node:test"
import { eq, inArray } from "drizzle-orm"
import { BOARD_COLORS } from "../src/lib/board-colors.js"
import ApiError from "../src/common/utils/error.js"
import { createDb, type Db } from "../src/db/index.js"
import { categoriesTable, notesTable, taskboardsTable, user as userTable } from "../src/db/schema.js"
import TaskboardService, { MAX_TASKBOARDS_PER_USER, STARTER_CONTENT } from "../src/taskboard/taskboard.service.js"
import { taskboardSchema, updateTaskboardSchema } from "../src/taskboard/taskboard.types.js"

describe("Taskboard validation schemas", () => {
    it("trims the name and makes position optional on create", () => {
        const parsed = taskboardSchema.parse({ name: "  Sprint  " })
        assert.equal(parsed.name, "Sprint")
        assert.equal(parsed.position, undefined)
    })

    it("rejects empty, blank and over-long names and bad positions", () => {
        assert.equal(taskboardSchema.safeParse({ name: "" }).success, false)
        assert.equal(taskboardSchema.safeParse({ name: "   " }).success, false)
        assert.equal(taskboardSchema.safeParse({ name: "x".repeat(101) }).success, false)
        assert.equal(taskboardSchema.safeParse({ name: "ok", position: 0 }).success, false)
        assert.equal(taskboardSchema.safeParse({ name: "ok", position: -1 }).success, false)
    })

    it("accepts only the preset colours, defaulting to none on create", () => {
        assert.equal(taskboardSchema.parse({ name: "x" }).color, undefined)
        for (const color of BOARD_COLORS) assert.equal(taskboardSchema.safeParse({ name: "x", color }).success, true)
        assert.equal(updateTaskboardSchema.safeParse({ color: "green" }).success, true)
        for (const bad of ["pink", "#ff0000", "", "BLUE", 3, null]) {
            assert.equal(taskboardSchema.safeParse({ name: "x", color: bad }).success, false, String(bad))
            assert.equal(updateTaskboardSchema.safeParse({ color: bad }).success, false, String(bad))
        }
    })

    it("requires something to change on update, and ignores unknown fields", () => {
        assert.equal(updateTaskboardSchema.safeParse({}).success, false)
        assert.equal(updateTaskboardSchema.safeParse({ name: "New" }).success, true)
        assert.equal(updateTaskboardSchema.safeParse({ position: 2 }).success, true)
        const parsed = updateTaskboardSchema.parse({ name: "New", ownerId: "attacker" }) as Record<string, unknown>
        assert.equal("ownerId" in parsed, false)
    })
})

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL)

describe("Taskboard service integration", { skip: !hasDatabaseUrl }, () => {
    let db: Db
    let client: Awaited<ReturnType<typeof createDb>>["client"]

    const userAId = `test-tb-a-${randomUUID()}`
    const userBId = `test-tb-b-${randomUUID()}`

    before(async () => {
        const conn = await createDb(process.env.DATABASE_URL!)
        db = conn.db
        client = conn.client
        await db.insert(userTable).values([
            { id: userAId, name: "User A", email: `${userAId}@example.test` },
            { id: userBId, name: "User B", email: `${userBId}@example.test` },
        ])
    })

    after(async () => {
        if (db) await db.delete(userTable).where(inArray(userTable.id, [userAId, userBId]))
        if (client) await client.end()
    })

    async function rejects(promise: Promise<unknown>, status: number) {
        await assert.rejects(promise, (err) => err instanceof ApiError && err.status === status)
    }

    it("creates boards at the end of the list by default and lists only the caller's, in order", async () => {
        const first = await TaskboardService.createTaskboard(db, userAId, { name: "First" })
        const second = await TaskboardService.createTaskboard(db, userAId, { name: "Second" })
        await TaskboardService.createTaskboard(db, userBId, { name: "B's board" })

        assert.equal(first.ownerId, userAId)
        assert.ok(second.position > first.position)

        const mine = await TaskboardService.getTaskboards(db, userAId)
        assert.deepEqual(mine.map((b) => b.name), ["First", "Second"])
    })

    it("starts every new board with three categories, each holding one note", async () => {
        const board = await TaskboardService.createTaskboard(db, userAId, { name: "Starter check" })
        const cats = await db.select().from(categoriesTable).where(eq(categoriesTable.taskboardId, board.id)).orderBy(categoriesTable.position)
        assert.deepEqual(cats.map((c) => c.title), STARTER_CONTENT.map((i) => i.category))
        assert.ok(cats.every((c) => c.userId === userAId))
        const notes = await db.select().from(notesTable).where(inArray(notesTable.categoryId, cats.map((c) => c.id)))
        assert.equal(notes.length, 3)
        assert.deepEqual(new Set(notes.map((n) => n.categoryId)), new Set(cats.map((c) => c.id)))
    })

    it("fetches one board, but only for its owner", async () => {
        const [board] = await TaskboardService.getTaskboards(db, userAId)
        assert.equal((await TaskboardService.getTaskboard(db, userAId, board!.id)).id, board!.id)
        await rejects(TaskboardService.getTaskboard(db, userBId, board!.id), 404)
        await rejects(TaskboardService.getTaskboard(db, userAId, randomUUID()), 404)
    })

    it("updates name and position, bumps updatedAt, and refuses other users", async () => {
        const [board] = await TaskboardService.getTaskboards(db, userAId)
        const updated = await TaskboardService.updateTaskboard(db, userAId, board!.id, { name: "Renamed", position: 50 })
        assert.equal(updated.name, "Renamed")
        assert.equal(updated.position, 50)
        assert.ok(updated.updatedAt.getTime() >= board!.updatedAt.getTime())

        await rejects(TaskboardService.updateTaskboard(db, userBId, board!.id, { name: "Hijack" }), 404)
        const reread = await TaskboardService.getTaskboard(db, userAId, board!.id)
        assert.equal(reread.name, "Renamed")
    })

    it("new boards are blue unless a colour is given, and the owner can recolour; others cannot", async () => {
        const plain = await TaskboardService.createTaskboard(db, userBId, { name: "Plain" })
        assert.equal(plain.color, "blue")
        const red = await TaskboardService.createTaskboard(db, userBId, { name: "Red one", color: "red" })
        assert.equal(red.color, "red")

        const recoloured = await TaskboardService.updateTaskboard(db, userBId, plain.id, { color: "purple" })
        assert.equal(recoloured.color, "purple")
        assert.equal(recoloured.name, "Plain")
        assert.equal((await TaskboardService.getTaskboard(db, userBId, plain.id)).color, "purple")

        await rejects(TaskboardService.updateTaskboard(db, userAId, plain.id, { color: "green" }), 404)
        assert.equal((await TaskboardService.getTaskboard(db, userBId, plain.id)).color, "purple")
    })

    it("caps the number of boards per user", async () => {
        let current = (await TaskboardService.getTaskboards(db, userAId)).length
        while (current < MAX_TASKBOARDS_PER_USER) {
            await TaskboardService.createTaskboard(db, userAId, { name: `Extra ${current}` })
            current++
        }
        await rejects(TaskboardService.createTaskboard(db, userAId, { name: "One too many" }), 400)
        // another user is unaffected
        await TaskboardService.createTaskboard(db, userBId, { name: "B's second" })
    })

    it("deleting a board removes its categories and notes, and only for the owner", async () => {
        const board = await TaskboardService.createTaskboard(db, userBId, { name: "To delete" })
        const [category] = await db
            .insert(categoriesTable)
            .values({ userId: userBId, taskboardId: board.id, title: "Cat", position: 1 })
            .returning()
        await db.insert(notesTable).values({ categoryId: category!.id, title: "Note", position: 1 })

        await rejects(TaskboardService.deleteTaskboard(db, userAId, board.id), 404)

        await TaskboardService.deleteTaskboard(db, userBId, board.id)
        assert.equal((await db.select().from(taskboardsTable).where(eq(taskboardsTable.id, board.id))).length, 0)
        assert.equal((await db.select().from(categoriesTable).where(eq(categoriesTable.id, category!.id))).length, 0)
        assert.equal((await db.select().from(notesTable).where(eq(notesTable.categoryId, category!.id))).length, 0)
    })

    it("refuses to delete a user's only board", async () => {
        const boards = await TaskboardService.getTaskboards(db, userBId)
        for (const board of boards.slice(1)) await TaskboardService.deleteTaskboard(db, userBId, board.id)
        const [only] = await TaskboardService.getTaskboards(db, userBId)
        await rejects(TaskboardService.deleteTaskboard(db, userBId, only!.id), 400)
        assert.equal((await TaskboardService.getTaskboards(db, userBId)).length, 1)
    })
})
