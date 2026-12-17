import { and, asc, eq } from "drizzle-orm"
import ApiError from "../common/utils/error.js"
import { categoriesTable, notesTable, taskboardsTable } from "../db/schema.js"
import type { Db } from "../db/index.js"
import type { taskboardInput, updateTaskboardInput } from "./taskboard.types.js"

export const MAX_TASKBOARDS_PER_USER = 10

// What every new taskboard starts with: three categories, each with one example note.
export const STARTER_CONTENT = [
    { category: "To do", note: "Add your first task" },
    { category: "In progress", note: "Drag a note here when you start it" },
    { category: "Done", note: "Tick a note to mark it done" },
] as const

const TaskboardService = {

    getTaskboards: async (db: Db, userId: string) => {
        return db
            .select()
            .from(taskboardsTable)
            .where(eq(taskboardsTable.ownerId, userId))
            .orderBy(asc(taskboardsTable.position), asc(taskboardsTable.createdAt))
    }
    ,
    getTaskboard: async (db: Db, userId: string, id: string) => {
        const [taskboard] = await db
            .select()
            .from(taskboardsTable)
            .where(and(eq(taskboardsTable.id, id), eq(taskboardsTable.ownerId, userId)))

        if (!taskboard) {
            throw ApiError.notFound("Taskboard not found")
        }

        return taskboard
    }
    ,
    createTaskboard: async (db: Db, userId: string, input: taskboardInput) => {
        const existing = await db
            .select({ position: taskboardsTable.position })
            .from(taskboardsTable)
            .where(eq(taskboardsTable.ownerId, userId))

        if (existing.length >= MAX_TASKBOARDS_PER_USER) {
            throw ApiError.badRequest(`You can have at most ${MAX_TASKBOARDS_PER_USER} taskboards`)
        }

        // Default: last in the list.
        const position = input.position ?? existing.reduce((max, row) => Math.max(max, row.position), 0) + 1

        // One transaction: a board is never left half-seeded.
        return db.transaction(async (tx) => {
            const [newTaskboard] = await tx.insert(taskboardsTable).values({
                name: input.name,
                ownerId: userId,
                position,
            }).returning()

            if (!newTaskboard) {
                throw ApiError.internal("Failed to create taskboard")
            }

            const categories = await tx.insert(categoriesTable).values(
                STARTER_CONTENT.map((item, index) => ({
                    userId,
                    taskboardId: newTaskboard.id,
                    title: item.category,
                    position: index + 1,
                })),
            ).returning()

            await tx.insert(notesTable).values(
                categories.map((category, index) => ({
                    categoryId: category.id,
                    title: STARTER_CONTENT[index]!.note,
                    position: 1,
                })),
            )

            return newTaskboard
        })
    }
    ,
    updateTaskboard: async (db: Db, userId: string, id: string, input: updateTaskboardInput) => {
        const [updatedTaskboard] = await db.update(taskboardsTable)
            .set({ ...input, updatedAt: new Date() })
            .where(and(eq(taskboardsTable.id, id), eq(taskboardsTable.ownerId, userId)))
            .returning()

        if (!updatedTaskboard) {
            throw ApiError.notFound("Taskboard not found")
        }

        return updatedTaskboard
    }
    ,
    // Deleting a taskboard also deletes its categories and their notes (foreign key cascades).
    deleteTaskboard: async (db: Db, userId: string, id: string) => {
        return db.transaction(async (tx) => {
            // Lock this user's boards so two deletes at once can't both pass the "not the last board" check.
            const boards = await tx
                .select({ id: taskboardsTable.id })
                .from(taskboardsTable)
                .where(eq(taskboardsTable.ownerId, userId))
                .for("update")

            if (!boards.some((board) => board.id === id)) {
                throw ApiError.notFound("Taskboard not found")
            }
            if (boards.length <= 1) {
                throw ApiError.badRequest("You can't delete your only taskboard")
            }

            const [deleted] = await tx.delete(taskboardsTable)
                .where(and(eq(taskboardsTable.id, id), eq(taskboardsTable.ownerId, userId)))
                .returning()

            if (!deleted) {
                throw ApiError.notFound("Taskboard not found")
            }

            return deleted
        })
    }
}

export default TaskboardService
