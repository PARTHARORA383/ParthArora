import { statusToast } from "@/components/task/status-toast"
import { getApiErrorMessage } from "@/lib/axios/error"
import { reorderNote } from "@/lib/axios/notes"
import { useBoardStore } from "@/lib/store/board-store"

/**
 * When a note is marked done it slides to the bottom of its category.
 *
 * - It waits for the done animation (tick, strike, nudge) to finish first.
 * - The reorder is applied to the store at once (the list re-renders in the new order) and saved
 *   with one PATCH /notes/:id/reorder call. Reordering never changes a note's version, so nothing
 *   needs refetching.
 * - The slide itself is a FLIP animation run by the category list (see `takePendingFlip`): we record
 *   where every card is just before the reorder, and the list animates each card from there.
 */

/** Long enough for the done animation (about 0.95 s) to play out before the card moves. */
const MOVE_DELAY_MS = 900
/** How often to look again while a drag is in progress. */
const BUSY_RETRY_MS = 400

/** Set by the drag-and-drop provider. A card is never moved under the user's pointer mid-drag. */
export const dragState = { active: false }

const timers = new Map<string, ReturnType<typeof setTimeout>>()
// categoryId -> (noteId -> top of the card in the viewport, before the reorder)
const pendingFlip = new Map<string, Map<string, number>>()

function clearTimer(noteId: string) {
    const timer = timers.get(noteId)
    if (timer !== undefined) clearTimeout(timer)
    timers.delete(noteId)
}

function listElement(categoryId: string) {
    return document.querySelector<HTMLElement>(`[data-notes-list="${CSS.escape(categoryId)}"]`)
}

function recordCardPositions(categoryId: string) {
    const list = listElement(categoryId)
    if (!list) return
    const tops = new Map<string, number>()
    for (const card of list.querySelectorAll<HTMLElement>(":scope > [data-note-id]")) {
        tops.set(card.dataset.noteId as string, card.getBoundingClientRect().top)
    }
    pendingFlip.set(categoryId, tops)
}

/** The card positions recorded before the last reorder of this category, if any. Read once. */
export function takePendingFlip(categoryId: string) {
    const tops = pendingFlip.get(categoryId)
    pendingFlip.delete(categoryId)
    return tops
}

/** Stops a scheduled move, e.g. because the note was un-ticked again. */
export function cancelMoveToBottom(noteId: string) {
    clearTimer(noteId)
}

async function moveToBottom(categoryId: string, noteId: string) {
    const store = useBoardStore.getState()
    const notes = store.notesByCategoryId[categoryId] ?? []
    const index = notes.findIndex((note) => note.id === noteId)
    const note = notes[index]
    if (!note || !note.done || index === notes.length - 1) return

    recordCardPositions(categoryId)
    store.moveNote(categoryId, categoryId, noteId, notes.length - 1)

    const after = useBoardStore.getState().notesByCategoryId[categoryId] ?? []
    const prevPosition = after[after.length - 2]?.position

    useBoardStore.getState().setNoteReordering(noteId, true)
    try {
        const reordered = await reorderNote(noteId, { prevPosition })
        // No refetch: the store already holds the right order, and re-rendering the whole list while
        // the cards are still sliding would cost frames.
        useBoardStore.getState().updateNote(categoryId, noteId, { position: reordered.position })
    } catch (err) {
        // Put it back where it was; no animation for the undo.
        pendingFlip.delete(categoryId)
        useBoardStore.getState().moveNote(categoryId, categoryId, noteId, index)
        statusToast.error(getApiErrorMessage(err, "Failed to move note"))
    } finally {
        useBoardStore.getState().setNoteReordering(noteId, false)
    }
}

/** Moves a note that was just marked done to the bottom of its category, once its animation is over. */
export function scheduleMoveToBottom(categoryId: string, noteId: string) {
    clearTimer(noteId)

    const attempt = () => {
        timers.delete(noteId)
        const note = useBoardStore.getState().notesByCategoryId[categoryId]?.find((candidate) => candidate.id === noteId)
        if (!note?.done) return // un-ticked, moved or deleted in the meantime

        if (dragState.active) {
            timers.set(noteId, setTimeout(attempt, BUSY_RETRY_MS))
            return
        }
        void moveToBottom(categoryId, noteId)
    }

    timers.set(noteId, setTimeout(attempt, MOVE_DELAY_MS))
}
