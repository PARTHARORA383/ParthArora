import type { QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"
import type { Taskboard } from "@/lib/axios/types/taskboard"
import { categoryKeys } from "@/lib/axios/query/category"
import { memberKeys } from "@/lib/axios/query/member"
import { noteKeys } from "@/lib/axios/query/notes"
import { taskboardKeys } from "@/lib/axios/query/taskboard"
import { useBoardStore } from "@/lib/store/board-store"
import { CLIENT_ID } from "./client-id"
import type { BoardEvent } from "./types"

// Turns a live event into a change of the React Query cache. The board components already copy
// that cache into the board store, so patching the cache is all that is needed: there is one
// place that decides what the screen shows. Categories or notes that were never loaded are left
// alone, they will be fetched fresh when opened.

const byPosition = <T extends { position: number; createdAt: string }>(a: T, b: T) =>
    a.position - b.position || a.createdAt.localeCompare(b.createdAt)

function upsertNote(queryClient: QueryClient, note: Note) {
    const key = noteKeys.byCategory(note.categoryId)
    queryClient.setQueryData<Note[]>(key, (current) => {
        if (!current) return current
        const existing = current.find((item) => item.id === note.id)
        // Never replace a note with an older copy (events can race a refetch).
        if (existing && existing.version > note.version) return current
        const next = existing
            ? current.map((item) => (item.id === note.id ? note : item))
            : [...current, note]
        return next.sort(byPosition)
    })
}

function removeNote(queryClient: QueryClient, categoryId: string, noteId: string) {
    queryClient.setQueryData<Note[]>(noteKeys.byCategory(categoryId), (current) =>
        current ? current.filter((note) => note.id !== noteId) : current,
    )
}

/** A note changed category: drop it from the column it used to be in. */
function removeFromOtherCategories(queryClient: QueryClient, note: Note, fromCategoryId?: string) {
    const lists = queryClient.getQueriesData<Note[]>({ queryKey: ["notes"] })
    for (const [key, list] of lists) {
        const categoryId = key[1] as string
        if (categoryId === note.categoryId) continue
        if (fromCategoryId && categoryId !== fromCategoryId) continue
        if (list?.some((item) => item.id === note.id)) removeNote(queryClient, categoryId, note.id)
    }
}

export type LeaveReason = "removed" | "board_deleted"

type Context = {
    taskboardId: string
    currentUserId: string | undefined
    /** The user can no longer be on this board: show a message and go back to the board list. */
    onLeave?: (reason: LeaveReason) => void
}

export function applyBoardEvent(queryClient: QueryClient, { taskboardId, currentUserId, onLeave }: Context, event: BoardEvent) {
    // This tab made the change itself and already shows it. (Except for losing access: that always applies.)
    if (event.clientId && event.clientId === CLIENT_ID && event.type !== "member.removed" && event.type !== "board.deleted") return

    switch (event.type) {
        case "note.created":
        case "note.updated":
            removeFromOtherCategories(queryClient, event.note)
            upsertNote(queryClient, event.note)
            useBoardStore.getState().markRemoteChange(event.note.id, event.actor.name || "Someone")
            return

        case "note.moved":
            removeFromOtherCategories(queryClient, event.note, event.fromCategoryId)
            upsertNote(queryClient, event.note)
            useBoardStore.getState().markRemoteChange(event.note.id, event.actor.name || "Someone")
            return

        case "note.deleted":
            removeNote(queryClient, event.categoryId, event.noteId)
            toast(`${event.actor.name || "Someone"} deleted a note`)
            return

        case "notes.reordered":
            for (const categoryId of event.categoryIds) {
                void queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(categoryId) })
            }
            return

        case "category.created":
            queryClient.setQueryData<Category[]>(categoryKeys.byTaskboard(taskboardId), (current) => {
                if (!current || current.some((category) => category.id === event.category.id)) return current
                return [...current, event.category].sort(byPosition)
            })
            return

        case "category.updated":
            queryClient.setQueryData<Category[]>(categoryKeys.byTaskboard(taskboardId), (current) =>
                current
                    ?.map((category) => (category.id === event.category.id ? { ...category, ...event.category } : category))
                    .sort(byPosition),
            )
            return

        case "category.deleted":
            queryClient.setQueryData<Category[]>(categoryKeys.byTaskboard(taskboardId), (current) =>
                current?.filter((category) => category.id !== event.categoryId),
            )
            queryClient.removeQueries({ queryKey: noteKeys.byCategory(event.categoryId) })
            toast(`${event.actor.name || "Someone"} deleted a category`)
            return

        case "board.renamed":
            queryClient.setQueryData<Taskboard>(taskboardKeys.detail(taskboardId), (current) =>
                current ? { ...current, name: event.board.name } : current,
            )
            void queryClient.invalidateQueries({ queryKey: taskboardKeys.all, exact: true })
            return

        case "member.role_changed":
            // The user's own role decides what the UI offers: reload it. Others only show in the share dialog.
            if (event.userId === currentUserId) {
                void queryClient.invalidateQueries({ queryKey: taskboardKeys.detail(taskboardId) })
            }
            void queryClient.invalidateQueries({ queryKey: memberKeys.byTaskboard(taskboardId) })
            return

        case "member.removed":
            if (event.userId === currentUserId) {
                onLeave?.("removed")
                return
            }
            void queryClient.invalidateQueries({ queryKey: memberKeys.byTaskboard(taskboardId) })
            return

        case "board.deleted":
            onLeave?.("board_deleted")
            return
    }
}

/** After a reconnect or a missed event: refetch everything this board shows. */
export function resyncBoard(queryClient: QueryClient, taskboardId: string) {
    void queryClient.invalidateQueries({ queryKey: taskboardKeys.detail(taskboardId) })
    void queryClient.invalidateQueries({ queryKey: categoryKeys.byTaskboard(taskboardId) })
    void queryClient.invalidateQueries({ queryKey: ["notes"] })
}
