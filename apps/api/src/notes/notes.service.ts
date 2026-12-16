import ApiError from "../common/utils/error.js"
import { categoriesTable, notesTable } from "../db/schema.js"
import { and, asc, count, eq, inArray, isNull, sql } from "drizzle-orm"
import type { createNoteInput, updateNoteInput, reorderNoteInput } from "./notes.types.js"
import type { Db } from "../db/index.js"
import { extractSubtaskIds, normalizeSubtaskContent } from "./notes.doc.js"

export const MAX_NOTES_PER_CATEGORY = 500
const POSITION_MAP = 1024
const CREATE_POSITION_GAP = 50
const MIN_GAP = 1

type NoteRow = typeof notesTable.$inferSelect
export type NoteWithSubtasks = NoteRow & { subtasks: NoteRow[] }
type DbExecutor = Db | Parameters<Parameters<Db["transaction"]>[0]>[0]

function sameTimestamp(a: Date | null, b: Date | null) {
    return (a?.getTime() ?? null) === (b?.getTime() ?? null)
}

async function findOwnedCategory(db: DbExecutor, userId: string, categoryId: string) {
    const [category] = await db
        .select()
        .from(categoriesTable)
        .where(and(eq(categoriesTable.id, categoryId), eq(categoriesTable.userId, userId)))

    return category ?? null
}

async function findOwnedNote(db: DbExecutor, userId: string, noteId: string) {
    const [row] = await db
        .select({ note: notesTable })
        .from(notesTable)
        .innerJoin(categoriesTable, eq(notesTable.categoryId, categoriesTable.id))
        .where(and(eq(notesTable.id, noteId), eq(categoriesTable.userId, userId)))

    return row?.note ?? null
}

async function fetchSubtasksForParents(db: DbExecutor, categoryId: string, parentIds: string[]) {
    if (parentIds.length === 0) return new Map<string, NoteRow[]>()

    const subtasks = await db
        .select()
        .from(notesTable)
        .where(and(eq(notesTable.categoryId, categoryId), inArray(notesTable.parentId, parentIds)))
        .orderBy(asc(notesTable.position), asc(notesTable.createdAt))

    const byParentId = new Map<string, NoteRow[]>()
    for (const subtask of subtasks) {
        if (!subtask.parentId) continue
        const list = byParentId.get(subtask.parentId)
        if (list) list.push(subtask)
        else byParentId.set(subtask.parentId, [subtask])
    }

    return byParentId
}

type SubtaskInput = {
    id?: string
    title: string
    content?: string | null
    done?: boolean
    deadline?: string | null
    position?: number
}
type OrderedSubtask = Omit<SubtaskInput, "position"> & { position: number }

// Decide each subtask's position.
//
// When the (stored) document contains subtask blocks, the document is the
// single source of order: the ids in it must match the submitted ids exactly,
// and position is the block's index in the document. Without any blocks
// (legacy / API clients) the array order, or an explicit position, is used.
function resolveSubtaskOrder(content: string | null | undefined, subtasks: SubtaskInput[]): OrderedSubtask[] {
    const docIds = extractSubtaskIds(content)

    // No blocks in the document (legacy / plain API clients): array order.
    if (docIds.length === 0) {
        return subtasks.map((subtask, index) => ({ ...subtask, position: subtask.position ?? index + 1 }))
    }

    if (new Set(docIds).size !== docIds.length) {
        throw ApiError.badRequest("Document references the same subtask more than once")
    }

    const byId = new Map<string, SubtaskInput>()
    for (const subtask of subtasks) {
        if (!subtask.id) {
            throw ApiError.badRequest("Subtasks must have an id when the document contains subtask blocks")
        }
        byId.set(subtask.id, subtask)
    }

    if (byId.size !== docIds.length || docIds.some((docId) => !byId.has(docId))) {
        throw ApiError.badRequest("Subtasks in the document do not match the submitted subtasks")
    }

    return docIds.map((docId, index) => ({ ...byId.get(docId)!, position: index + 1 }))
}

// A subtask id the caller is about to insert must not already exist anywhere
// (another parent, another user). Existing children of this parent are
// filtered out by the caller before this runs.
async function assertSubtaskIdsFree(db: DbExecutor, subtasks: Array<{ id?: string }>) {
    const ids = subtasks.flatMap((subtask) => (subtask.id ? [subtask.id] : []))
    if (ids.length === 0) return

    const taken = await db
        .select({ id: notesTable.id })
        .from(notesTable)
        .where(inArray(notesTable.id, ids))

    if (taken.length > 0) {
        throw ApiError.badRequest("Subtask id is already in use")
    }
}

const NotesService = {

    // All parent notes under one category, in position order, with nested subtasks.
    // Scoped to a single category owned by the authenticated user.
    getNotesByCategory: async (
        db: Db,
        userId: string,
        categoryId: string,
        { limit, offset }: { limit?: number; offset?: number } = {},
    ): Promise<NoteWithSubtasks[]> => {
        const category = await findOwnedCategory(db, userId, categoryId)

        if (!category) {
            throw ApiError.notFound("Category not found")
        }

        const baseQuery = db
            .select()
            .from(notesTable)
            .where(and(eq(notesTable.categoryId, categoryId), isNull(notesTable.parentId)))
            .orderBy(asc(notesTable.position), asc(notesTable.createdAt))

        // No `limit` sent: unpaginated, same shape as before this param
        // existed. `offset` only makes sense paired with a `limit`, so it's
        // ignored without one rather than silently skipping that many rows
        // of an otherwise-full response.
        const parents = limit === undefined
            ? await baseQuery
            : await baseQuery.limit(limit).offset(offset ?? 0)

        const subtasksByParentId = await fetchSubtasksForParents(
            db,
            categoryId,
            parents.map((parent) => parent.id),
        )

        return parents.map((parent) => ({
            ...parent,
            subtasks: subtasksByParentId.get(parent.id) ?? [],
        }))
    }
    ,
    createNote: async (db: Db, userId: string, input: createNoteInput): Promise<NoteWithSubtasks> => {
        const { categoryId, title, position, deadline, done, subtasks = [] } = input
        const content = input.content ? normalizeSubtaskContent(input.content) : (input.content ?? null)

        return db.transaction(async (tx) => {
            const category = await findOwnedCategory(tx, userId, categoryId)

            if (!category) {
                throw ApiError.badRequest("Category not found")
            }

            const [existing] = await tx
                .select({ total: count() })
                .from(notesTable)
                .where(and(eq(notesTable.categoryId, categoryId), isNull(notesTable.parentId)))
            if ((existing?.total ?? 0) >= MAX_NOTES_PER_CATEGORY) {
                throw ApiError.badRequest(`A category can hold at most ${MAX_NOTES_PER_CATEGORY} notes`)
            }

            const parentDone = done ?? false
            const ordered = resolveSubtaskOrder(content, subtasks)

            const [note] = await tx.insert(notesTable).values({
                categoryId,
                parentId: null,
                title,
                position,
                content,
                done: parentDone,
                deadline: deadline ? new Date(deadline) : null,
            }).returning()

            if (!note) {
                throw ApiError.internal("Failed to create note")
            }

            let createdSubtasks: NoteRow[] = []
            if (ordered.length > 0) {
                await assertSubtaskIdsFree(tx, ordered)

                createdSubtasks = await tx.insert(notesTable).values(
                    ordered.map((subtask) => ({
                        // Client-generated ids let the document reference a subtask
                        // before it exists; the DB default covers id-less inputs.
                        ...(subtask.id ? { id: subtask.id } : {}),
                        categoryId: note.categoryId,
                        parentId: note.id,
                        title: subtask.title,
                        content: subtask.content ?? null,
                        // Completing the parent on creation marks all subtasks completed.
                        done: parentDone ? true : (subtask.done ?? false),
                        deadline: subtask.deadline ? new Date(subtask.deadline) : null,
                        position: subtask.position,
                    })),
                ).returning()

                createdSubtasks.sort(
                    (a, b) => a.position - b.position || a.createdAt.getTime() - b.createdAt.getTime(),
                )
            }

            return {
                ...note,
                subtasks: createdSubtasks,
            }
        })
    }
    ,
    updateNote: async (db: Db, userId: string, id: string, input: updateNoteInput): Promise<NoteWithSubtasks> => {
        const touchesDocument = input.content !== undefined || input.subtasks !== undefined
        if (touchesDocument && input.version === undefined) {
            throw ApiError.badRequest("version is required when updating content or subtasks")
        }

        return db.transaction(async (tx) => {
            const owned = await findOwnedNote(tx, userId, id)

            if (!owned) {
                throw ApiError.notFound("Note not found")
            }

            if (owned.parentId !== null) {
                throw ApiError.badRequest("Subtasks cannot be updated directly; update the parent note")
            }

            // Lock the parent row so concurrent saves of the same note run one
            // after the other, and re-read it so the version check sees the
            // committed value.
            const [existing] = await tx
                .select()
                .from(notesTable)
                .where(eq(notesTable.id, id))
                .for("update")

            if (!existing) {
                throw ApiError.notFound("Note not found")
            }

            if (input.version !== undefined && input.version !== existing.version) {
                throw ApiError.conflict("This note was changed elsewhere. Reload to get the latest version.")
            }

            if (input.categoryId && input.categoryId !== existing.categoryId) {
                const category = await findOwnedCategory(tx, userId, input.categoryId)

                if (!category) {
                    throw ApiError.badRequest("Category not found")
                }
            }

            const targetCategoryId = input.categoryId ?? existing.categoryId
            const categoryChanged = targetCategoryId !== existing.categoryId
            const nextParentDone = input.done !== undefined ? input.done : existing.done
            // Flipping the parent's done state (either way) sets every subtask to the same state:
            // completing the parent completes all subtasks, reopening it reopens them all.
            const cascadeDone: boolean | null = existing.done !== nextParentDone ? nextParentDone : null
            const now = new Date()

            const nextContent = input.content !== undefined
                ? (input.content === null ? null : normalizeSubtaskContent(input.content))
                : undefined

            const parentPatch: Partial<typeof notesTable.$inferInsert> = {}
            if (categoryChanged) parentPatch.categoryId = targetCategoryId
            if (input.title !== undefined && input.title !== existing.title) parentPatch.title = input.title
            if (input.position !== undefined && input.position !== existing.position) parentPatch.position = input.position
            if (nextContent !== undefined && nextContent !== existing.content) parentPatch.content = nextContent
            if (input.done !== undefined && input.done !== existing.done) parentPatch.done = input.done
            // "deadline" is only touched when the key was actually sent, so a
            // request that omits it leaves the current value untouched, while
            // sending null explicitly clears it.
            if ("deadline" in input) {
                const nextDeadline = input.deadline ? new Date(input.deadline) : null
                if (!sameTimestamp(nextDeadline, existing.deadline)) {
                    parentPatch.deadline = nextDeadline
                }
            }

            // Every PUT bumps the version (even when only subtasks changed), so
            // any other open editor learns its copy is stale.
            const [updatedParent] = await tx
                .update(notesTable)
                .set({ ...parentPatch, version: sql`${notesTable.version} + 1`, updatedAt: now })
                .where(eq(notesTable.id, id))
                .returning()

            if (!updatedParent) {
                throw ApiError.internal("Failed to update note")
            }

            if (input.subtasks !== undefined) {
                const currentSubtasks = await tx
                    .select()
                    .from(notesTable)
                    .where(eq(notesTable.parentId, id))

                const currentById = new Map(currentSubtasks.map((subtask) => [subtask.id, subtask]))
                // The document is the source of truth for order; also checks that
                // the ids in the document and in the array match exactly.
                const ordered = resolveSubtaskOrder(nextContent, input.subtasks)

                const submittedIds = new Set<string>()
                for (const subtask of ordered) {
                    if (subtask.id) submittedIds.add(subtask.id)
                }

                // Ids we don't already own under this parent must be brand new
                // (client-generated). If one is in use anywhere else, reject.
                await assertSubtaskIdsFree(
                    tx,
                    ordered.filter((subtask) => subtask.id && !currentById.has(subtask.id)),
                )

                const idsToDelete = currentSubtasks
                    .filter((subtask) => !submittedIds.has(subtask.id))
                    .map((subtask) => subtask.id)

                if (idsToDelete.length > 0) {
                    await tx
                        .delete(notesTable)
                        .where(and(eq(notesTable.parentId, id), inArray(notesTable.id, idsToDelete)))
                }

                const toInsert: Array<typeof notesTable.$inferInsert> = []

                for (const subtask of ordered) {
                    const prev = subtask.id ? currentById.get(subtask.id) : undefined

                    if (!prev) {
                        toInsert.push({
                            ...(subtask.id ? { id: subtask.id } : {}),
                            categoryId: targetCategoryId,
                            parentId: id,
                            title: subtask.title,
                            content: subtask.content ?? null,
                            done: cascadeDone ?? (subtask.done ?? false),
                            deadline: subtask.deadline ? new Date(subtask.deadline) : null,
                            position: subtask.position,
                        })
                        continue
                    }

                    const patch: Partial<typeof notesTable.$inferInsert> = {}

                    if (targetCategoryId !== prev.categoryId) patch.categoryId = targetCategoryId
                    if (subtask.title !== prev.title) patch.title = subtask.title

                    if (subtask.content !== undefined) {
                        const nextSubContent = subtask.content ?? null
                        if (nextSubContent !== prev.content) patch.content = nextSubContent
                    }

                    const nextDone = cascadeDone ?? (subtask.done ?? prev.done)
                    if (nextDone !== prev.done) patch.done = nextDone

                    if ("deadline" in subtask) {
                        const nextDeadline = subtask.deadline ? new Date(subtask.deadline) : null
                        if (!sameTimestamp(nextDeadline, prev.deadline)) {
                            patch.deadline = nextDeadline
                        }
                    }

                    if (subtask.position !== prev.position) patch.position = subtask.position

                    if (Object.keys(patch).length > 0) {
                        await tx
                            .update(notesTable)
                            .set({ ...patch, updatedAt: now })
                            .where(and(eq(notesTable.id, prev.id), eq(notesTable.parentId, id)))
                    }
                }

                if (toInsert.length > 0) {
                    await tx.insert(notesTable).values(toInsert)
                }
            } else {
                // Partial parent update (e.g. cross-category DnD move): keep subtasks aligned.
                if (categoryChanged) {
                    await tx
                        .update(notesTable)
                        .set({ categoryId: targetCategoryId, updatedAt: now })
                        .where(eq(notesTable.parentId, id))
                }
                if (cascadeDone !== null) {
                    await tx
                        .update(notesTable)
                        .set({ done: cascadeDone, updatedAt: now })
                        .where(and(eq(notesTable.parentId, id), eq(notesTable.done, !cascadeDone)))
                }
            }

            const finalSubtasks = await tx
                .select()
                .from(notesTable)
                .where(eq(notesTable.parentId, id))
                .orderBy(asc(notesTable.position), asc(notesTable.createdAt))

            return {
                ...updatedParent,
                subtasks: finalSubtasks,
            }
        })
    }
    ,
    deleteNote: async (db: Db, userId: string, id: string) => {
        const existing = await findOwnedNote(db, userId, id)

        if (!existing) {
            throw ApiError.notFound("Note not found")
        }

        if (existing.parentId !== null) {
            throw ApiError.badRequest("Subtasks must be deleted by updating the parent note")
        }

        await db.delete(notesTable).where(and(eq(notesTable.id, id), eq(notesTable.categoryId, existing.categoryId)))

        return existing
    }
    ,
    // Moves a parent note to sit between prevPosition and nextPosition within its
    // *current* categoryId (either may be omitted for the top/bottom of the
    // list). A cross-category move updates categoryId first via updateNote,
    // then this reorders it among its new siblings. Tries a float midpoint
    // first; when repeated drops have squeezed the gap too thin, rebalances
    // the whole category's parent notes with even spacing and places it there.
    reorderNote: async (db: Db, userId: string, id: string, input: reorderNoteInput) => {
        const note = await findOwnedNote(db, userId, id)

        if (!note) {
            throw ApiError.notFound("Note not found")
        }

        if (note.parentId !== null) {
            throw ApiError.badRequest("Subtasks must be reordered by updating the parent note")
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
        .where(and(eq(notesTable.categoryId, categoryId), isNull(notesTable.parentId)))
        .orderBy(asc(notesTable.position))

    const others = siblings.filter((sibling) => sibling.id !== noteId)

    const insertIndex =
        prevPosition !== undefined ? others.findIndex((sibling) => sibling.position === prevPosition) + 1
            : nextPosition !== undefined ? Math.max(others.findIndex((sibling) => sibling.position === nextPosition), 0)
                : 0

    const orderedIds = others.map((sibling) => sibling.id)
    orderedIds.splice(insertIndex, 0, noteId)

    return db.transaction(async (tx) => {
        let updatedNote: NoteRow | undefined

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
