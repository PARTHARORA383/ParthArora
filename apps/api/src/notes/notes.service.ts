import ApiError from "../common/utils/error.js"
import { categoriesTable, notesTable } from "../db/schema.js"
import { and, asc, eq } from "drizzle-orm"
import type { createNoteInput, updateNoteInput, reorderNoteInput } from "./notes.types.js"
import type { Db } from "../db/index.js"

const POSITION_MAP = 1024
const CREATE_POSITION_GAP = 50
const MIN_GAP = 1

async function findOwnedCategory(db: Db, userId: string, categoryId: string) {
    const [category] = await db
        .select()
        .from(categoriesTable)
        .where(and(eq(categoriesTable.id, categoryId), eq(categoriesTable.userId, userId)))

    return category ?? null
}

async function findOwnedNote(db: Db, userId: string, noteId: string) {
    const [row] = await db
        .select({ note: notesTable })
        .from(notesTable)
        .innerJoin(categoriesTable, eq(notesTable.categoryId, categoriesTable.id))
        .where(and(eq(notesTable.id, noteId), eq(categoriesTable.userId, userId)))

    return row?.note ?? null
}

const NotesService = {

    // All notes under one category, in position order. Scoped to a single
    // category owned by the authenticated user.
    getNotesByCategory: async (
        db: Db,
        userId: string,
        categoryId: string,
        { limit, offset }: { limit?: number; offset?: number } = {},
    ) => {
        const category = await findOwnedCategory(db, userId, categoryId)

        if (!category) {
            throw ApiError.notFound("Category not found")
        }

        const query = db
            .select()
            .from(notesTable)
            .where(eq(notesTable.categoryId, categoryId))
            .orderBy(asc(notesTable.position))

        // No `limit` sent: unpaginated, same shape as before this param
        // existed. `offset` only makes sense paired with a `limit`, so it's
        // ignored without one rather than silently skipping that many rows
        // of an otherwise-full response.
        if (limit === undefined) return query

        return query.limit(limit).offset(offset ?? 0)
    }
    ,
    createNote: async (db: Db, userId: string, input: createNoteInput) => {
        const { categoryId, title, position, deadline, content, done } = input

        const category = await findOwnedCategory(db, userId, categoryId)

        if (!category) {
            throw ApiError.badRequest("Category not found")
        }

        const [note] = await db.insert(notesTable).values({
            categoryId,
            title,
            position,
            content: content ?? null,
            done: done ?? false,
            deadline: deadline ? new Date(deadline) : null,
        }).returning()

        if (!note) {
            throw ApiError.internal("Failed to create note")
        }

        return note
    }
    ,
    updateNote: async (db: Db, userId: string, id: string, input: updateNoteInput) => {
        const existing = await findOwnedNote(db, userId, id)

        if (!existing) {
            throw ApiError.notFound("Note not found")
        }

        if (input.categoryId) {
            const category = await findOwnedCategory(db, userId, input.categoryId)

            if (!category) {
                throw ApiError.badRequest("Category not found")
            }
        }

        const { categoryId, title, position, deadline, content, done } = input

        const [updatedNote] = await db.update(notesTable)
            .set({
                ...(categoryId !== undefined ? { categoryId } : {}),
                ...(title !== undefined ? { title } : {}),
                ...(position !== undefined ? { position } : {}),
                ...(content !== undefined ? { content } : {}),
                ...(done !== undefined ? { done } : {}),
                // "deadline" is only touched when the key was actually sent, so a
                // request that omits it leaves the current value untouched, while
                // sending null explicitly clears it.
                ...("deadline" in input ? { deadline: deadline ? new Date(deadline) : null } : {}),
                updatedAt: new Date(),
            })
            .where(and(eq(notesTable.id, id), eq(notesTable.categoryId, existing.categoryId)))
            .returning()

        if (!updatedNote) {
            throw ApiError.internal("Failed to update note")
        }

        return updatedNote
    }
    ,
    deleteNote: async (db: Db, userId: string, id: string) => {
        const existing = await findOwnedNote(db, userId, id)

        if (!existing) {
            throw ApiError.notFound("Note not found")
        }

        await db.delete(notesTable).where(and(eq(notesTable.id, id), eq(notesTable.categoryId, existing.categoryId)))

        return existing
    }
    ,
    // Moves a note to sit between prevPosition and nextPosition within its
    // *current* categoryId (either may be omitted for the top/bottom of the
    // list). A cross-category move updates categoryId first via updateNote,
    // then this reorders it among its new siblings. Tries a float midpoint
    // first; when repeated drops have squeezed the gap too thin, rebalances
    // the whole category's notes with even spacing and places it there.
    reorderNote: async (db: Db, userId: string, id: string, input: reorderNoteInput) => {
        const note = await findOwnedNote(db, userId, id)

        if (!note) {
            throw ApiError.notFound("Note not found")
        }

        const { prevPosition, nextPosition } = input

        const gap = prevPosition !== undefined && nextPosition !== undefined
            ? nextPosition - prevPosition
            : null

        if (gap !== null && gap < MIN_GAP) {
            return rebalanceAndPlace(db, note.categoryId, id, prevPosition, nextPosition)
        }

        const newPosition =
            prevPosition !== undefined && nextPosition !== undefined ? (prevPosition + nextPosition) / 2
                : prevPosition !== undefined ? prevPosition + CREATE_POSITION_GAP
                    : nextPosition !== undefined ? nextPosition / 2
                        : POSITION_MAP

        const [updatedNote] = await db.update(notesTable)
            .set({ position: newPosition, updatedAt: new Date() })
            .where(and(eq(notesTable.id, id), eq(notesTable.categoryId, note.categoryId)))
            .returning()

        if (!updatedNote) {
            throw ApiError.internal("Failed to reorder note")
        }

        return updatedNote
    }

}

async function rebalanceAndPlace(
    db: Db,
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
                .where(and(eq(notesTable.id, orderedId), eq(notesTable.categoryId, categoryId)))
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
