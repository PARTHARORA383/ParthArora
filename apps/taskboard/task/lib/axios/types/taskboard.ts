export type Role = "owner" | "admin" | "contributor"

/** What a role may do on a board. The server decides; the UI only mirrors it. */
export type Permission =
    | "board.view"
    | "board.rename"
    | "board.delete"
    | "members.manage"
    | "category.manage"
    | "note.manage"

export interface Taskboard {
    id: string
    name: string
    /** Folder colour on the home page: one of the keys in lib/board-colors.ts. */
    color: string
    ownerId: string
    position: number
    createdAt: string
    updatedAt: string
    /** The signed-in user's role on this board. */
    role: Role
    permissions: Permission[]
}

export interface UpdateTaskboardInput {
    name?: string
    color?: string
    position?: number
}

export interface CreateTaskboardInput {
    name: string
    position?: number
}
