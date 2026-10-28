"use client"

import { Ellipsis, Trash2 } from "lucide-react"
import { EditableText } from "@/components/common/editable-text"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCollapsiblePanel } from "./collapsible-panel"
import { updateCategory, deleteCategory } from "@/lib/axios/category"
import { useBoardStore } from "@/lib/store/board-store"
import type { Category } from "@/lib/axios/types/category"

export function CategoryPanelHeader({ category }: { category: Category }) {
    const updateCategoryInStore = useBoardStore((state) => state.updateCategory)
    const removeCategory = useBoardStore((state) => state.removeCategory)
    const { isCollapsed, expand, collapse } = useCollapsiblePanel()

    const handleTitleChange = async (title: string) => {
        updateCategoryInStore(category.id, { title })

        try {
            await updateCategory(category.id, { title })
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
        // pr-10 keeps this row clear of the panel's own collapse chevron,
        // which sits absolutely positioned at top-2 right-2.
        <div className="group/header flex items-center justify-between gap-2 pr-10">
            <EditableText
                value={category.title}
                onChange={handleTitleChange}
                size="sm"
                className="flex-1 truncate"
                aria-label="Category title"
            />

            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover/header:opacity-100">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            aria-label="More"
                            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <Ellipsis className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => (isCollapsed ? expand() : collapse())}>
                            {isCollapsed ? "Open" : "Collapse"}
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={handleDelete}>
                            <Trash2 />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    )
}
