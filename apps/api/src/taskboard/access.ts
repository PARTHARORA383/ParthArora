import { and, eq } from "drizzle-orm"
import ApiError from "../common/utils/error.js"
import { categoriesTable, notesTable, taskboardMembersTable } from "../db/schema.js"
import type { Db } from "../db/index.js"

export type DbExecutor = Db | Parameters<Parameters<Db["transaction"]>[0]>[0]

// Role-based access control (RBAC). A user has one role per taskboard; the role decides which
// actions they may take there. Every service asks `requireRole` (or one of the helpers below)
// instead of checking ownership itself, so the rules live in this one file.

export const ROLES = ["owner", "admin", "contributor"] as const
export type Role = (typeof ROLES)[number]

export type Action =
    | "board.view"      // see the board, its categories and notes
    | "board.rename"
    | "board.delete"
    | "members.manage"  // invite people, change roles, remove members
    | "category.manage" // create, edit, delete and reorder categories
    | "note.manage"     // create, edit, delete, reorder and tick notes

const PERMISSIONS: Record<Role, readonly Action[]> = {
    owner: ["board.view", "board.rename", "board.delete", "members.manage", "category.manage", "note.manage"],
    admin: ["board.view", "category.manage", "note.manage"],
    contributor: ["board.view"],
}

export function can(role: Role, action: Action): boolean {
    return PERMISSIONS[role].includes(action)
}

/** Every action the role may take. The frontend uses this to show only what the user can do. */
export function permissionsFor(role: Role): readonly Action[] {
    return PERMISSIONS[role]
}

function isRole(value: string): value is Role {
    return (ROLES as readonly string[]).includes(value)
}

function check(role: string | null | undefined, action: Action, notFoundMessage: string): Role {
    // Not a member (or the thing doesn't exist): "not found", so nobody can probe for other people's boards.
    if (!role || !isRole(role)) throw ApiError.notFound(notFoundMessage)
    if (!can(role, action)) throw ApiError.forbidden("You don't have permission to do that")
    return role
}

/** The user's role on a taskboard, or null if they are not a member. */
export async function getRole(db: DbExecutor, userId: string, taskboardId: string): Promise<Role | null> {
    const [row] = await db
        .select({ role: taskboardMembersTable.role })
        .from(taskboardMembersTable)
        .where(and(eq(taskboardMembersTable.taskboardId, taskboardId), eq(taskboardMembersTable.userId, userId)))
    return row && isRole(row.role) ? row.role : null
}

/** 404 if the user is not on the board, 403 if their role can't do `action`; otherwise their role. */
export async function requireRole(db: DbExecutor, userId: string, taskboardId: string, action: Action): Promise<Role> {
    return check(await getRole(db, userId, taskboardId), action, "Taskboard not found")
}

/** The category, once the user is allowed to do `action` on the board it sits on. */
export async function requireCategoryAccess(db: DbExecutor, userId: string, categoryId: string, action: Action) {
    const [row] = await db
        .select({ category: categoriesTable, role: taskboardMembersTable.role })
        .from(categoriesTable)
        .leftJoin(
            taskboardMembersTable,
            and(eq(taskboardMembersTable.taskboardId, categoriesTable.taskboardId), eq(taskboardMembersTable.userId, userId)),
        )
        .where(eq(categoriesTable.id, categoryId))

    check(row?.role, action, "Category not found")
    return row!.category
}

/** The note, once the user is allowed to do `action` on the board it sits on. */
export async function requireNoteAccess(db: DbExecutor, userId: string, noteId: string, action: Action) {
    const [row] = await db
        .select({ note: notesTable, role: taskboardMembersTable.role })
        .from(notesTable)
        .innerJoin(categoriesTable, eq(notesTable.categoryId, categoriesTable.id))
        .leftJoin(
            taskboardMembersTable,
            and(eq(taskboardMembersTable.taskboardId, categoriesTable.taskboardId), eq(taskboardMembersTable.userId, userId)),
        )
        .where(eq(notesTable.id, noteId))

    check(row?.role, action, "Note not found")
    return row!.note
}
