import ApiError from "../common/utils/error.js"
import { categoriesTable, taskboardMembersTable, taskboardsTable } from "../db/schema.js"
import { requireCategoryAccess, requireRole } from "../taskboard/access.js"
import { type categoryInput, type updateCategoryInput } from "./category.types.js"
import { and, asc, count, eq } from "drizzle-orm"
import type { Db } from "../db/index.js"

export const MAX_CATEGORIES_PER_TASKBOARD = 50

// The taskboard a new category goes on: the one named (the user must be allowed to manage categories
// there); otherwise (a client that doesn't send one yet) the user's first own taskboard.
async function resolveTaskboardForCreate(db: Db, userId: string, taskboardId?: string) {
    if (taskboardId) {
        await requireRole(db, userId, taskboardId, "category.manage")
        return taskboardId
    }

    const [first] = await db
        .select({ id: taskboardsTable.id })
        .from(taskboardsTable)
        .where(eq(taskboardsTable.ownerId, userId))
        .orderBy(asc(taskboardsTable.position), asc(taskboardsTable.createdAt))
        .limit(1)
    if (!first) throw ApiError.badRequest("Create a taskboard first")
    return first.id
}

const CategoryService = {

    // With a taskboardId: that taskboard's categories (any member may read them). Without one (older
    // clients): the categories of every taskboard the user is on.
    getCategories: async (db: Db, userId: string, taskboardId?: string) => {
        if (taskboardId) {
            await requireRole(db, userId, taskboardId, "board.view")
            return db
                .select()
                .from(categoriesTable)
                .where(eq(categoriesTable.taskboardId, taskboardId))
                .orderBy(asc(categoriesTable.position))
        }

        const rows = await db
            .select({ category: categoriesTable })
            .from(categoriesTable)
            .innerJoin(
                taskboardMembersTable,
                and(eq(taskboardMembersTable.taskboardId, categoriesTable.taskboardId), eq(taskboardMembersTable.userId, userId)),
            )
            .orderBy(asc(categoriesTable.position))
        return rows.map((row) => row.category)
    }
    ,
    createCategory: async (db: Db, userId: string, input: categoryInput) => {
        const { title, position } = input
        const taskboardId = await resolveTaskboardForCreate(db, userId, input.taskboardId)

        const [existing] = await db
            .select({ total: count() })
            .from(categoriesTable)
            .where(eq(categoriesTable.taskboardId, taskboardId))
        if ((existing?.total ?? 0) >= MAX_CATEGORIES_PER_TASKBOARD) {
            throw ApiError.badRequest(`A taskboard can have at most ${MAX_CATEGORIES_PER_TASKBOARD} categories`)
        }

        const [newCategory] = await db.insert(categoriesTable).values({
            userId,
            taskboardId,
            title,
            position,
        }).returning()

        if (!newCategory) {
            throw ApiError.internal("Failed to create category")
        }

        return newCategory
    }
    ,
    updateCategory: async (db: Db, userId: string, id: string, input: updateCategoryInput) => {
        await requireCategoryAccess(db, userId, id, "category.manage")

        const [updatedCategory] = await db.update(categoriesTable)
            .set({ ...input, updatedAt: new Date() })
            .where(eq(categoriesTable.id, id))
            .returning()

        if (!updatedCategory) {
            throw ApiError.notFound("Category not found")
        }

        return updatedCategory
    }
    ,
    deleteCategory: async (db: Db, userId: string, id: string) => {
        await requireCategoryAccess(db, userId, id, "category.manage")

        const [deleted] = await db.delete(categoriesTable)
            .where(eq(categoriesTable.id, id))
            .returning()

        if (!deleted) {
            throw ApiError.notFound("Category not found")
        }

        return deleted
    }
}

export default CategoryService;
