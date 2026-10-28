"use client"

import { Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { NotesText } from "./notes-text"

export type NotesHeaderProps = {
    title: string
    onTitleChange: (title: string) => void
    /** Omit to render the title with no delete affordance. */
    onDelete?: () => void
    className?: string
}

export function NotesHeader({ title, onTitleChange, onDelete, className }: NotesHeaderProps) {
    return (
        // Hover is driven by the ancestor Notes card's `group/notes`, so the
        // delete button shows when hovering anywhere on the note, not just here.
        <div className={cn("relative flex items-start", className)}>
            <NotesText
                value={title}
                onChange={onTitleChange}
                markdown={false}
                placeholder="Untitled"
                aria-label="Note title"
                className={cn(
                    "truncate text-sm font-medium text-neutral-900",
                    onDelete && "pr-7",
                )}
            />

            {onDelete && (
                // Taken out of the flow so it never pushes the title over.
                <button
                    type="button"
                    onClick={onDelete}
                    aria-label="Delete note"
                    // Solid hover fill (not a translucent black overlay),
                    // tuned to sit on the note's own light yellow background.
                    className="absolute top-0 right-0 flex size-7 items-center justify-center rounded-md text-neutral-500 opacity-0 transition-opacity hover:bg-[#E8DA8A] hover:text-neutral-800 group-hover/notes:opacity-100"
                >
                    <Trash2 className="size-4" />
                </button>
            )}
        </div>
    )
}

export default NotesHeader
