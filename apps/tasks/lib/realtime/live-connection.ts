import type { BoardConnection } from "./board-socket"

// The open board's live connection, so any component (the note editor) can announce what the user
// is editing without the socket being passed down through props. Set by useBoardLive.

let current: BoardConnection | null = null

export function setLiveConnection(connection: BoardConnection | null) {
    current = connection
}

/** Tell the board which note this user has open for editing, or null when they close it. */
export function announceEditing(noteId: string | null) {
    current?.setEditing(noteId)
}
