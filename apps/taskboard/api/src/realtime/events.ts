import type { categoriesTable, taskboardsTable } from "../db/schema.js"
import type { NoteWithSubtasks } from "../taskboard/notes/notes.service.js"
import type { Role } from "../taskboard/access.js"

// The realtime contract for one taskboard room.
//
// Flow: a controller saves to Postgres, then publishes a `BoardEventBody` for that board. The
// BoardRoom Durable Object stamps it into a `BoardEvent` (adds `seq`, `at`) and sends it to every
// socket on the board. Over the wire this is JSON, so Date fields arrive as ISO strings; the
// frontend keeps its own copy of these types with `string` dates.
//
// Rules:
//  - Events describe what changed AFTER it was saved. The room never decides anything.
//  - Note events carry the full row (with subtasks) so clients can patch their cache without a refetch.
//  - A reorder that had to renumber many rows sends `notes.reordered` instead: clients refetch that category.

type CategoryRow = typeof categoriesTable.$inferSelect
type TaskboardRow = typeof taskboardsTable.$inferSelect

/** Who made the change. Clients use it for "Alex edited this" and to ignore their own echoes. */
export type BoardActor = {
    id: string
    name: string
}

export type BoardEventBody =
    // Notes
    | { type: "note.created"; note: NoteWithSubtasks }
    | { type: "note.updated"; note: NoteWithSubtasks }
    | { type: "note.deleted"; noteId: string; categoryId: string }
    // A single note moved (same or another category) without renumbering its neighbours.
    | { type: "note.moved"; note: NoteWithSubtasks; fromCategoryId: string }
    // Neighbours were renumbered, so a patch is not enough: refetch these categories.
    | { type: "notes.reordered"; categoryIds: string[] }

    // Categories
    | { type: "category.created"; category: CategoryRow }
    | { type: "category.updated"; category: CategoryRow }
    | { type: "category.deleted"; categoryId: string }

    // Board
    | { type: "board.renamed"; board: Pick<TaskboardRow, "id" | "name"> }
    | { type: "board.deleted" }

    // Members. The room closes the sockets of a removed user; role changes ask that user to reload permissions.
    | { type: "member.removed"; userId: string }
    | { type: "member.role_changed"; userId: string; role: Role }

export type BoardEventType = BoardEventBody["type"]

/** What a socket receives. `seq` increases by one per event in a room, so a gap means a missed event. */
export type BoardEvent = BoardEventBody & {
    seq: number
    /** ISO timestamp set by the room. */
    at: string
    boardId: string
    actor: BoardActor
    /** The browser tab that made the change (from the X-Client-Id header), so that tab can ignore its own echo. */
    clientId?: string
}

/** First message on every socket: where the room's sequence is now. */
export type RoomHello = { type: "hello"; seq: number }

/** One person on the board. `noteId` is the note they have open for editing, if any (never what they type). */
export type PresenceUser = {
  userId: string
  name: string
  noteId: string | null
  /** The user's picture, as shown next to their name: a built-in avatar key and/or their Google/GitHub picture URL. */
  avatar?: string | null
  image?: string | null
}

/** Who is online right now. Ephemeral: no `seq`, and the whole list is sent each time (a board has at most 10 people). */
export type RoomPresence = { type: "presence"; users: PresenceUser[] }

export type RoomMessage = BoardEvent | RoomHello | RoomPresence

/** What a browser may send to the room. */
export type ClientMessage = { type: "editing"; noteId: string | null }

/** What the Worker sends to the room's internal /publish endpoint. */
export type PublishRequest = {
    boardId: string
    actor: BoardActor
    clientId?: string
    event: BoardEventBody
}
