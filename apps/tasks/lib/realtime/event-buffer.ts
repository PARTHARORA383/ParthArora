import { dragState } from "@/components/task/notes/move-done-note"
import { useBoardStore } from "@/lib/store/board-store"

// While the user drags a card, or a drop is still being saved, the board shows a local preview that
// the live events must not overwrite. Events that arrive in that window wait here, in order, and
// are applied the moment the board is idle again.

let queue: Array<() => void> = []

function isBoardBusy() {
    return dragState.active || Object.keys(useBoardStore.getState().reorderingNoteIds).length > 0
}

/** Runs `apply` now, or as soon as the board is idle if a drag or a drop is in progress. */
export function runWhenIdle(apply: () => void) {
    if (isBoardBusy() || queue.length > 0) queue.push(apply)
    else apply()
}

/** Call when a drag ends, is cancelled, or its save settles. Applies what was held back, if the board is idle. */
export function flushWhenIdle() {
    if (isBoardBusy()) return
    const waiting = queue
    queue = []
    for (const apply of waiting) apply()
}

/** Forget held-back events (the board is being left). */
export function discardBuffered() {
    queue = []
}
