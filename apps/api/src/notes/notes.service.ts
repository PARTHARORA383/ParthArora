import ApiError from "../common/utils/error.js"
import { db } from "../db/index.js"
import { categoriesTable, notesTable, tasksTable } from "../db/schema.js"
import { asc, eq, inArray } from "drizzle-orm"
import type { createNoteInput, updateNoteInput, reorderNoteInput } from "./notes.types.js"

const POSITION_MAP = 1024
const CREATE_POSITION_GAP = 50
const MIN_GAP = 1

const NotesService = {

    // All notes under one category (position order), each with its tasks
    // (position order) nested inside. Scoped to a single category, rather
    // than every category at once, so this can take pagination later without
    // changing shape.
    getNotesByCategory: async (categoryId: string) => {
        const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId))

        if (!category) {
            throw ApiError.notFound("Category not found")
        }

        const notes = await db
            .select()
            .from(notesTable)
            .where(eq(notesTable.categoryId, categoryId))
            .orderBy(asc(notesTable.position))

        if (notes.length === 0) {
            return []
        }

        const tasks = await db
            .select()
            .from(tasksTable)
            .where(inArray(tasksTable.noteId, notes.map((note) => note.id)))
            .orderBy(asc(tasksTable.position))

        const tasksByNoteId = new Map<string, typeof tasks>()
        for (const task of tasks) {
            const list = tasksByNoteId.get(task.noteId) ?? []
            list.push(task)
            tasksByNoteId.set(task.noteId, list)
        }

        return notes.map((note) => ({
            ...note,
            tasks: tasksByNoteId.get(note.id) ?? [],
        }))
    }
    ,
    createNote: async (input: createNoteInput) => {
        const { categoryId, title, position, deadline, tasks } = input

        const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId))

        if (!category) {
            throw ApiError.badRequest("Category not found")
        }

        return db.transaction(async (tx) => {
            const [note] = await tx.insert(notesTable).values({
                categoryId,
                title,
                position,
                deadline: deadline ? new Date(deadline) : null,
            }).returning()

            if (!note) {
                throw ApiError.internal("Failed to create note")
            }

            const createdTasks = tasks.length > 0
                ? await tx.insert(tasksTable).values(
                    tasks.map((task) => ({
                        noteId: note.id,
                        title: task.title,
                        position: task.position,
                        deadline: task.deadline ? new Date(task.deadline) : null,
                    })),
                ).returning()
                : []

            return { ...note, tasks: createdTasks }
        })
    }
    ,
    updateNote: async (id: string, input: updateNoteInput) => {
        const [existing] = await db.select().from(notesTable).where(eq(notesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Note not found")
        }

        if (input.categoryId) {
            const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, input.categoryId))

            if (!category) {
                throw ApiError.badRequest("Category not found")
            }
        }

        const { categoryId, title, position, deadline } = input

        const [updatedNote] = await db.update(notesTable)
            .set({
                ...(categoryId !== undefined ? { categoryId } : {}),
                ...(title !== undefined ? { title } : {}),
                ...(position !== undefined ? { position } : {}),
                // "deadline" is only touched when the key was actually sent, so a
                // request that omits it leaves the current value untouched, while
                // sending null explicitly clears it.
                ...("deadline" in input ? { deadline: deadline ? new Date(deadline) : null } : {}),
                updatedAt: new Date(),
            })
            .where(eq(notesTable.id, id))
            .returning()

        if (!updatedNote) {
            throw ApiError.internal("Failed to update note")
        }

        return updatedNote
    }
    ,
    deleteNote: async (id: string) => {
        const [existing] = await db.select().from(notesTable).where(eq(notesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Note not found")
        }

        return db.transaction(async (tx) => {
            await tx.delete(tasksTable).where(eq(tasksTable.noteId, id))
            await tx.delete(notesTable).where(eq(notesTable.id, id))
            return existing
        })
    }
    ,
    // Moves a note to sit between prevPosition and nextPosition within its
    // *current* categoryId (either may be omitted for the top/bottom of the
    // list). A cross-category move updates categoryId first via updateNote,
    // then this reorders it among its new siblings. Tries a float midpoint
    // first; when repeated drops have squeezed the gap too thin, rebalances
    // the whole category's notes with even spacing and places it there.
    reorderNote: async (id: string, input: reorderNoteInput) => {
        const [note] = await db.select().from(notesTable).where(eq(notesTable.id, id))

        if (!note) {
            throw ApiError.notFound("Note not found")
        }

        const { prevPosition, nextPosition } = input

        const gap = prevPosition !== undefined && nextPosition !== undefined
            ? nextPosition - prevPosition
            : null

        if (gap !== null && gap < MIN_GAP) {
            return rebalanceAndPlace(note.categoryId, id, prevPosition, nextPosition)
        }

        const newPosition =
            prevPosition !== undefined && nextPosition !== undefined ? (prevPosition + nextPosition) / 2
                : prevPosition !== undefined ? prevPosition + CREATE_POSITION_GAP
                    : nextPosition !== undefined ? nextPosition / 2
                        : POSITION_MAP

        const [updatedNote] = await db.update(notesTable)
            .set({ position: newPosition, updatedAt: new Date() })
            .where(eq(notesTable.id, id))
            .returning()

        if (!updatedNote) {
            throw ApiError.internal("Failed to reorder note")
        }

        return updatedNote
    }

}

async function rebalanceAndPlace(
    categoryId: string,
    noteId: string,
    prevPosition: number | undefined,
    nextPosition: number | undefined,
) {
    const siblings = await db
        .select()
        .from(notesTable)
        .where(eq(notesTable.categoryId, categoryId))
        .orderBy(asc(notesTable.position))

    const others = siblings.filter((sibling) => sibling.id !== noteId)

    const insertIndex =
        prevPosition !== undefined ? others.findIndex((sibling) => sibling.position === prevPosition) + 1
            : nextPosition !== undefined ? Math.max(others.findIndex((sibling) => sibling.position === nextPosition), 0)
                : 0

    const orderedIds = others.map((sibling) => sibling.id)
    orderedIds.splice(insertIndex, 0, noteId)

    return db.transaction(async (tx) => {
        let updatedNote: typeof notesTable.$inferSelect | undefined

        for (const [index, orderedId] of orderedIds.entries()) {
            const position = POSITION_MAP + index * CREATE_POSITION_GAP
            const [row] = await tx.update(notesTable)
                .set({ position, updatedAt: new Date() })
                .where(eq(notesTable.id, orderedId))
                .returning()

            if (orderedId === noteId) {
                updatedNote = row
            }
        }

        if (!updatedNote) {
            throw ApiError.internal("Failed to reorder note")
        }

        return updatedNote
    })
}

export default NotesService
