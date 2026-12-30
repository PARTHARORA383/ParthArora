import "dotenv/config"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { after, before, describe, it } from "node:test"
import { inArray } from "drizzle-orm"
import ApiError from "../src/common/utils/error.js"
import { createDb, type Db } from "../src/db/index.js"
import { user as userTable } from "../src/db/schema.js"
import { STARTER_CONTENT } from "../src/taskboard/taskboard.service.js"
import CategoryService, { MAX_CATEGORIES_PER_TASKBOARD } from "../src/taskboard/category/category.service.js"
import { categorySchema, getCategoriesQuerySchema, updateCategorySchema } from "../src/taskboard/category/category.types.js"
import TaskboardService from "../src/taskboard/taskboard.service.js"

describe("Category schemas with taskboards", () => {
    it("takes an optional taskboard id that must be a uuid", () => {
        assert.equal(categorySchema.safeParse({ title: "T", position: 1 }).success, true)
        assert.equal(categorySchema.safeParse({ title: "T", position: 1, taskboardId: randomUUID() }).success, true)
        assert.equal(categorySchema.safeParse({ title: "T", position: 1, taskboardId: "nope" }).success, false)
        assert.equal(getCategoriesQuerySchema.safeParse({}).success, true)
        assert.equal(getCategoriesQuerySchema.safeParse({ taskboardId: "nope" }).success, false)
    })

    it("does not let an update move a category to another taskboard", () => {
        const parsed = updateCategorySchema.parse({ title: "New", taskboardId: randomUUID() }) as Record<string, unknown>
        assert.equal("taskboardId" in parsed, false)
    })
})

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL)

describe("Categories per taskboard (integration)", { skip: !hasDatabaseUrl }, () => {
    let db: Db
    let client: Awaited<ReturnType<typeof createDb>>["client"]
    const userAId = `test-cat-a-${randomUUID()}`
    const userBId = `test-cat-b-${randomUUID()}`
    let boardA1: string
    let boardA2: string
    let boardB1: string

    before(async () => {
        const conn = await createDb(process.env.DATABASE_URL!)
        db = conn.db
        client = conn.client
        await db.insert(userTable).values([
            { id: userAId, name: "A", email: `${userAId}@example.test` },
            { id: userBId, name: "B", email: `${userBId}@example.test` },
        ])
        boardA1 = (await TaskboardService.createTaskboard(db, userAId, { name: "A one" })).id
        boardA2 = (await TaskboardService.createTaskboard(db, userAId, { name: "A two" })).id
        boardB1 = (await TaskboardService.createTaskboard(db, userBId, { name: "B one" })).id
    })

    after(async () => {
        if (db) await db.delete(userTable).where(inArray(userTable.id, [userAId, userBId]))
        if (client) await client.end()
    })

    // New boards come with starter categories; these tests only care about the ones they add.
    const starterTitles = new Set<string>(STARTER_CONTENT.map((item) => item.category))
    const own = async (userId: string, taskboardId?: string) =>
        (await CategoryService.getCategories(db, userId, taskboardId)).filter((c) => !starterTitles.has(c.title))

    async function rejects(promise: Promise<unknown>, status: number) {
        await assert.rejects(promise, (err) => err instanceof ApiError && err.status === status)
    }

    it("puts a category on the taskboard it names, and lists each taskboard's own", async () => {
        const onOne = await CategoryService.createCategory(db, userAId, { title: "On one", position: 1, taskboardId: boardA1 })
        const onTwo = await CategoryService.createCategory(db, userAId, { title: "On two", position: 1, taskboardId: boardA2 })
        assert.equal(onOne.taskboardId, boardA1)
        assert.equal(onTwo.taskboardId, boardA2)

        assert.deepEqual((await own(userAId, boardA1)).map((c) => c.title), ["On one"])
        assert.deepEqual((await own(userAId, boardA2)).map((c) => c.title), ["On two"])
    })

    it("without a taskboard id: creates on the user's first taskboard and lists all of theirs", async () => {
        const created = await CategoryService.createCategory(db, userAId, { title: "Legacy client", position: 2 })
        assert.equal(created.taskboardId, boardA1)
        const all = await own(userAId)
        assert.deepEqual(all.map((c) => c.title).sort(), ["Legacy client", "On one", "On two"])
    })

    it("refuses someone else's taskboard, for reading and for creating", async () => {
        await rejects(CategoryService.getCategories(db, userBId, boardA1), 404)
        await rejects(CategoryService.createCategory(db, userBId, { title: "Sneaky", position: 1, taskboardId: boardA1 }), 404)
        await rejects(CategoryService.getCategories(db, userAId, randomUUID()), 404)
        assert.equal((await CategoryService.getCategories(db, userAId, boardA1)).some((c) => c.title === "Sneaky"), false)
    })

    it("caps categories per taskboard, not per user", async () => {
        let current = (await CategoryService.getCategories(db, userBId, boardB1)).length
        while (current < MAX_CATEGORIES_PER_TASKBOARD) {
            await CategoryService.createCategory(db, userBId, { title: `Cat ${current}`, position: current + 1, taskboardId: boardB1 })
            current++
        }
        await rejects(CategoryService.createCategory(db, userBId, { title: "Too many", position: 99, taskboardId: boardB1 }), 400)

        // a second board for the same user starts fresh
        const boardB2 = (await TaskboardService.createTaskboard(db, userBId, { name: "B two" })).id
        const ok = await CategoryService.createCategory(db, userBId, { title: "Fits", position: 1, taskboardId: boardB2 })
        assert.equal(ok.taskboardId, boardB2)
    })

    it("a user with no taskboard gets a clear error when creating without an id", async () => {
        const lonely = `test-cat-lonely-${randomUUID()}`
        await db.insert(userTable).values({ id: lonely, name: "L", email: `${lonely}@example.test` })
        try {
            await rejects(CategoryService.createCategory(db, lonely, { title: "X", position: 1 }), 400)
        } finally {
            await db.delete(userTable).where(inArray(userTable.id, [lonely]))
        }
    })
})
