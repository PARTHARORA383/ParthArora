import ApiError from "../common/utils/error.js"
import { categoriesTable, taskboardsTable } from "../db/schema.js"
import { type categoryInput, type updateCategoryInput } from "./category.types.js"
import { and, asc, count, eq } from "drizzle-orm"
import type { Db } from "../db/index.js"

export const MAX_CATEGORIES_PER_TASKBOARD = 50

// The taskboard a request is about: the one named, if it is the caller's; otherwise (a client that
// doesn't send one yet) the caller's first taskboard.
async function resolveTaskboardId(db: Db, userId: string, taskboardId?: string) {
    if (taskboardId) {
        const [board] = await db
            .select({ id: taskboardsTable.id })
            .from(taskboardsTable)
            .where(and(eq(taskboardsTable.id, taskboardId), eq(taskboardsTable.ownerId, userId)))
        if (!board) throw ApiError.notFound("Taskboard not found")
        return board.id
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

    // With a taskboardId: that taskboard's categories. Without one (older clients): all of the user's.
    getCategories: async (db: Db, userId: string, taskboardId?: string) => {
        if (taskboardId) {
            const board = await resolveTaskboardId(db, userId, taskboardId)
            return db
                .select()
                .from(categoriesTable)
                .where(eq(categoriesTable.taskboardId, board))
                .orderBy(asc(categoriesTable.position))
        }

        return db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.userId, userId))
            .orderBy(asc(categoriesTable.position))
    }
    ,
    createCategory: async (db: Db, userId: string, input: categoryInput) => {
        const { title, position } = input
        const taskboardId = await resolveTaskboardId(db, userId, input.taskboardId)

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
        const [updatedCategory] = await db.update(categoriesTable)
            .set({ ...input, updatedAt: new Date() })
            .where(and(eq(categoriesTable.id, id), eq(categoriesTable.userId, userId)))
            .returning()

        if (!updatedCategory) {
            throw ApiError.notFound("Category not found")
        }

        return updatedCategory
    }
    ,
    deleteCategory: async (db: Db, userId: string, id: string) => {
        const [deleted] = await db.delete(categoriesTable)
            .where(and(eq(categoriesTable.id, id), eq(categoriesTable.userId, userId)))
            .returning()

        if (!deleted) {
            throw ApiError.notFound("Category not found")
        }

        return deleted
    }
}

export default CategoryService;
