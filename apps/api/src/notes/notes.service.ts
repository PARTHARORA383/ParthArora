import ApiError from "../common/utils/error.js"
import { db } from "../db/index.js"
import { categoriesTable, notesTable, tasksTable } from "../db/schema.js"
import { eq } from "drizzle-orm"
import type { createNoteInput, updateNoteInput } from "./notes.types.js"

const NotesService = {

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

}

export default NotesService
