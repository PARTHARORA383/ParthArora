import { notesTable, tasksTable } from "../db/schema.js"
import type { createTaskInput, updateTaskInput, reorderTaskInput } from "./tasks.types.js"
import { asc, eq } from "drizzle-orm"
import { db } from "../db/index.js"
import ApiError from "../common/utils/error.js"

const POSITION_MAP = 1024
const CREATE_POSITION_GAP = 50
// Below this, a midpoint has squeezed too thin to divide again; rebalance instead.
const MIN_GAP = 1

const TasksService = {

    createTask: async (noteId: string, input: createTaskInput) => {
        const [existingNote] = await db.select().from(notesTable).where(eq(notesTable.id, noteId))

        if (!existingNote) {
            throw ApiError.badRequest("Note not found")
        }

        //first fetch all the tasks of the note to find the max position
        const tasks = await db.select().from(tasksTable).where(eq(tasksTable.noteId, noteId))

        //get the task with the max position

        const maxPositionTask = tasks.reduce((maxTask, currentTask) => {
            return currentTask.position > maxTask.position ? currentTask : maxTask
        }, tasks[0])

        //create a new task at the position of the max position + CREATE_POSITION_GAP

        const newTaskPosition = maxPositionTask ? maxPositionTask.position + CREATE_POSITION_GAP : POSITION_MAP

        const [newTask] = await db.insert(tasksTable).values({
            noteId,
            title: input.title,
            position: newTaskPosition,
            ...(input.done !== undefined ? { done: input.done } : {}),
            deadline: input.deadline ? new Date(input.deadline) : null,
        }).returning()

        if (!newTask) {
            throw ApiError.internal("Failed to create task")
        }

        return newTask
    }
    ,
    updateTask: async (id: string, input: updateTaskInput) => {
        const [existingTask] = await db.select().from(tasksTable).where(eq(tasksTable.id, id))

        if (!existingTask) {
            throw ApiError.notFound("Task not found")
        }

        const { noteId, title, done, deadline } = input

        const [updatedTask] = await db.update(tasksTable)
            .set({
                ...(noteId !== undefined ? { noteId } : {}),
                ...(title !== undefined ? { title } : {}),
                ...(done !== undefined ? { done } : {}),
                // Same "omitted vs explicit null" rule used elsewhere: only touch
                // the column when the key was actually sent.
                ...("deadline" in input ? { deadline: deadline ? new Date(deadline) : null } : {}),
                updatedAt: new Date(),
            })
            .where(eq(tasksTable.id, id))
            .returning()

        if (!updatedTask) {
            throw ApiError.internal("Failed to update task")
        }

        return updatedTask
    }
    ,
    // Moves a task to sit between prevPosition and nextPosition (either may be
    // omitted for the top/bottom of the list). Tries a float midpoint first;
    // when repeated drops have squeezed the gap too thin, rebalances the whole
    // note's tasks with even spacing and places it there.
    reorderTask: async (id: string, input: reorderTaskInput) => {
        const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id))

        if (!task) {
            throw ApiError.notFound("Task not found")
        }

        const { prevPosition, nextPosition } = input

        const gap = prevPosition !== undefined && nextPosition !== undefined
            ? nextPosition - prevPosition
            : null

        if (gap !== null && gap < MIN_GAP) {
            return rebalanceAndPlace(task.noteId, id, prevPosition, nextPosition)
        }

        const newPosition =
            prevPosition !== undefined && nextPosition !== undefined ? (prevPosition + nextPosition) / 2
                : prevPosition !== undefined ? prevPosition + CREATE_POSITION_GAP
                    : nextPosition !== undefined ? nextPosition / 2
                        : POSITION_MAP

        const [updatedTask] = await db.update(tasksTable)
            .set({ position: newPosition, updatedAt: new Date() })
            .where(eq(tasksTable.id, id))
            .returning()

        if (!updatedTask) {
            throw ApiError.internal("Failed to reorder task")
        }

        return updatedTask
    }

}

// Re-spaces every task in a note by CREATE_POSITION_GAP, inserting `taskId`
// next to the sibling that used to sit at prevPosition/nextPosition, when a
// reorder's computed gap got too small to divide further. Runs in a
// transaction so the list is never left half-renumbered.
async function rebalanceAndPlace(
    noteId: string,
    taskId: string,
    prevPosition: number | undefined,
    nextPosition: number | undefined,
) {
    const siblings = await db
        .select()
        .from(tasksTable)
        .where(eq(tasksTable.noteId, noteId))
        .orderBy(asc(tasksTable.position))

    const others = siblings.filter((sibling) => sibling.id !== taskId)

    const insertIndex =
        prevPosition !== undefined ? others.findIndex((sibling) => sibling.position === prevPosition) + 1
            : nextPosition !== undefined ? Math.max(others.findIndex((sibling) => sibling.position === nextPosition), 0)
                : 0

    const orderedIds = others.map((sibling) => sibling.id)
    orderedIds.splice(insertIndex, 0, taskId)

    return db.transaction(async (tx) => {
        let updatedTask: typeof tasksTable.$inferSelect | undefined

        for (const [index, orderedId] of orderedIds.entries()) {
            const position = POSITION_MAP + index * CREATE_POSITION_GAP
            const [row] = await tx.update(tasksTable)
                .set({ position, updatedAt: new Date() })
                .where(eq(tasksTable.id, orderedId))
                .returning()

            if (orderedId === taskId) {
                updatedTask = row
            }
        }

        if (!updatedTask) {
            throw ApiError.internal("Failed to reorder task")
        }

        return updatedTask
    })
}

export default TasksService
