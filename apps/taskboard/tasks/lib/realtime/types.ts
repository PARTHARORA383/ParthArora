import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"
import type { Role } from "@/lib/axios/types/taskboard"

// Mirror of apps/taskboard/api/src/realtime/events.ts. Over the wire Date fields are ISO strings, which is
// what the rest of the app already uses, so Note and Category are reused as they are.

export type BoardActor = {
    id: string
    name: string
}

export type BoardEventBody =
    | { type: "note.created"; note: Note }
    | { type: "note.updated"; note: Note }
    | { type: "note.deleted"; noteId: string; categoryId: string }
    | { type: "note.moved"; note: Note; fromCategoryId: string }
    // Neighbours were renumbered: refetch these categories instead of patching.
    | { type: "notes.reordered"; categoryIds: string[] }
    | { type: "category.created"; category: Category }
    | { type: "category.updated"; category: Category }
    | { type: "category.deleted"; categoryId: string }
    | { type: "board.renamed"; board: { id: string; name: string } }
    | { type: "board.deleted" }
    | { type: "member.removed"; userId: string }
    | { type: "member.role_changed"; userId: string; role: Role }

export type BoardEvent = BoardEventBody & {
    /** Increases by one per event in a room: a gap means an event was missed. */
    seq: number
    at: string
    boardId: string
    actor: BoardActor
    /** The browser tab that made the change; that tab ignores its own echo. */
    clientId?: string
}

/** First message on every socket. */
export type RoomHello = { type: "hello"; seq: number }

/** One person on the board. `noteId` is the note they have open for editing, if any. */
export type PresenceUser = {
    userId: string
    name: string
    noteId: string | null
    /** A built-in avatar key the person picked, and/or their Google/GitHub picture. Older servers send neither. */
    avatar?: string | null
    image?: string | null
}

/** Who is online right now (the whole list, every time). */
export type RoomPresence = { type: "presence"; users: PresenceUser[] }

export type RoomMessage = BoardEvent | RoomHello | RoomPresence

/** What this browser may send to the room. */
export type ClientMessage = { type: "editing"; noteId: string | null }
