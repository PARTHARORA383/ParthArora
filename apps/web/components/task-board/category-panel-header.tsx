"use client"

import { Ellipsis, PanelLeftClose, PanelLeftOpen, Plus, Trash2 } from "lucide-react"
import { EditableText } from "@/components/common/editable-text"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { useCollapsiblePanel } from "./collapsible-panel"
import { useUpdateCategory, useDeleteCategory } from "@/lib/axios/query/category"
import { useBoardStore } from "@/lib/store/board-store"
import { useAddNote } from "@/hooks/use-add-note"
import type { Category } from "@/lib/axios/types/category"

export function CategoryPanelHeader({ category }: { category: Category }) {
    const updateCategoryInStore = useBoardStore((state) => state.updateCategory)
    const removeCategory = useBoardStore((state) => state.removeCategory)
    const { isCollapsed, expand, collapse } = useCollapsiblePanel()
    const { addNote, isCreating: isCreatingNote } = useAddNote(category)
    const { mutateAsync: updateCategory } = useUpdateCategory()
    const { mutateAsync: deleteCategory } = useDeleteCategory()

    const handleTitleChange = async (title: string) => {
        updateCategoryInStore(category.id, { title })

        try {
            await updateCategory({ id: category.id, input: { title } })
        } catch {
            // Request failed: fall back to what the server last had.
            updateCategoryInStore(category.id, { title: category.title })
        }
    }

    const handleDelete = async () => {
        removeCategory(category.id)

        try {
            await deleteCategory(category.id)
        } catch {
            // Nothing to roll back to locally once it's removed; a refetch
            // would bring it back if the delete actually failed server-side.
        }
    }

    return (
        // shrink-0 keeps this pinned at its own height while the body below
        // scrolls. The panel's own collapse chevron only renders while
        // collapsed (this header isn't visible then), so there's no need to
        // reserve space for it here.
        <div className="group/header flex shrink-0 items-start justify-between gap-2 border-y bg-muted px-4 py-1.5">
            <EditableText
                value={category.title}
                onChange={handleTitleChange}
                variant="plain"
                multiline
                className="min-w-0 flex-1 break-words text-sm font-medium text-muted-foreground"
                aria-label="Category title"
            />

            <TooltipProvider>
                <div className="flex shrink-0 items-center gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={addNote}
                                disabled={isCreatingNote}
                                aria-label="Add note"
                                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted-foreground/10 hover:text-foreground disabled:opacity-50"
                            >
                                <Plus className="size-4" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>Add note</TooltipContent>
                    </Tooltip>

                    <DropdownMenu>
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
                            <DropdownMenuItem onSelect={() => (isCollapsed ? expand() : collapse())}>
                                {isCollapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
                                {isCollapsed ? "Open" : "Collapse"}
                            </DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onSelect={handleDelete}>
                                <Trash2 />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </TooltipProvider>
        </div>
    )
}
