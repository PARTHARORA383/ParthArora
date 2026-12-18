"use client"

import { Ellipsis, Plus } from "lucide-react"
import { DeleteIcon } from "@/assets/icons"
import { statusToast } from "@/components/task/status-toast"
import { EditableText } from "@/components/editable-text"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "ui/components/dropdown-menu"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "ui/components/tooltip"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { categoryKeys, useUpdateCategory, useDeleteCategory } from "@/lib/axios/query/category"
import { noteKeys, useCreateNote } from "@/lib/axios/query/notes"
import { useTaskboardAccess } from "../taskboard-context"
import { useBoardStore } from "@/lib/store/board-store"
import type { Category } from "@/lib/axios/types/category"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: never[] = []

export function CategoryPanelHeader({ category }: { category: Category }) {
    const { can } = useTaskboardAccess()
    const canEditCategory = can("category.manage")
    const canAddNote = can("note.manage")
    const updateCategoryInStore = useBoardStore((state) => state.updateCategory)
    const removeCategory = useBoardStore((state) => state.removeCategory)
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const addNoteInStore = useBoardStore((state) => state.addNote)
    const requestOpenNoteEditor = useBoardStore((state) => state.requestOpenNoteEditor)
    const { mutateAsync: updateCategory } = useUpdateCategory()
    const { mutateAsync: deleteCategory } = useDeleteCategory()
    const { mutateAsync: createNote, isPending: isCreatingNote } = useCreateNote()
    const adjustCreatingNotes = useBoardStore((state) => state.adjustCreatingNotes)

    // Creates the note right away (so the sheet it opens only ever has to
    // update, never create) and leaves the sheet open on it for editing.
    const handleAddNote = async () => {
        const maxPosition = notes.reduce((max, note) => Math.max(max, note.position), 0)
        // A skeleton card shows at the bottom of the list while the request is in flight, and goes
        // away as soon as the real note is added, or the request fails.
        adjustCreatingNotes(category.id, 1)
        let skeletonShown = true
        const hideSkeleton = () => {
            if (!skeletonShown) return
            skeletonShown = false
            adjustCreatingNotes(category.id, -1)
        }
        try {
            const note = await createNote({
                categoryId: category.id,
                title: "", // untitled: the card and editor show a placeholder
                position: maxPosition + 1,
            })
            addNoteInStore(note)
            hideSkeleton()
            requestOpenNoteEditor(note)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            hideSkeleton()
            statusToast.error(getApiErrorMessage(err, "Failed to create note"))
        }
    }

    const handleTitleChange = async (title: string) => {
        updateCategoryInStore(category.id, { title })

        try {
            await updateCategory({ id: category.id, input: { title } })
            await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
        } catch (err) {
            // Request failed: fall back to what the server last had.
            updateCategoryInStore(category.id, { title: category.title })
            statusToast.error(getApiErrorMessage(err, "Failed to update category"))
        }
    }

    const handleDelete = async () => {
        const previousCategories = useBoardStore.getState().categories
        const previousNotes = notes
        removeCategory(category.id)

        try {
            await deleteCategory(category.id)
            await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
        } catch (err) {
            useBoardStore.getState().setCategories(previousCategories)
            useBoardStore.getState().setNotesForCategory(category.id, previousNotes)
            statusToast.error(getApiErrorMessage(err, "Failed to delete category"))
        }
    }

    return (
        // shrink-0 keeps this pinned at its own height while the body below scrolls.
        <div className="group/header flex shrink-0 items-center justify-between gap-2 px-4 py-1.5">
            <EditableText
                value={category.title}
                onChange={handleTitleChange}
                variant="plain"
                className="flex-1 truncate whitespace-nowrap text-base font-medium text-foreground"
                aria-label="Category title"
                readOnly={!canEditCategory}
            />

            <TooltipProvider>
                <div className="flex shrink-0 items-center gap-1">
                    {canAddNote && <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={handleAddNote}
                                disabled={isCreatingNote}
                                aria-label="Add note"
                                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted-foreground/10 hover:text-foreground disabled:opacity-50"
                            >
                                <Plus className="size-4" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>Add note</TooltipContent>
                    </Tooltip>}

                    {canEditCategory && <DropdownMenu>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label="More"
                                        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted-foreground/10 hover:text-foreground"
                                    >
                                        <Ellipsis className="size-4" />
                                    </button>
                                </DropdownMenuTrigger>
                            </TooltipTrigger>
                            <TooltipContent>More</TooltipContent>
                        </Tooltip>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem variant="destructive" onSelect={handleDelete}>
                                <DeleteIcon className="size-4" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>}
                </div>
            </TooltipProvider>
        </div>
    )
}
