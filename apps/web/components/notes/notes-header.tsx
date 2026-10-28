"use client"

import { GripVertical, Trash2 } from "lucide-react"
import type { PointerEventHandler } from "react"
import { cn } from "@/lib/utils"
import { NotesText } from "./notes-text"

export type NotesHeaderProps = {
    title: string
    onTitleChange: (title: string) => void
    /** Omit to render the title with no delete affordance. */
    onDelete?: () => void
    /** Omit to render the title with no grab handle. Starts a drag immediately (no hold delay). */
    onGrabPointerDown?: PointerEventHandler<HTMLButtonElement>
    className?: string
}

export function NotesHeader({ title, onTitleChange, onDelete, onGrabPointerDown, className }: NotesHeaderProps) {
    const hasActions = Boolean(onDelete || onGrabPointerDown)

    return (
        // Hover is driven by the ancestor Notes card's `group/notes`, so the
        // actions show when hovering anywhere on the note, not just here.
        <div className={cn("flex items-start gap-1", className)}>
            <NotesText
                value={title}
                onChange={onTitleChange}
                markdown={false}
                placeholder="Untitled"
                aria-label="Note title"
                className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-900"
            />

            {hasActions && (
                <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover/notes:opacity-100">
                    {onDelete && (
                        <button
                            type="button"
                            onClick={onDelete}
                            aria-label="Delete note"
                            // Solid hover fill (not a translucent black overlay),
                            // tuned to sit on the note's own light yellow background.
                            className="flex size-7 items-center justify-center rounded-md text-neutral-500 hover:bg-[#E8DA8A] hover:text-neutral-800"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    )}

                    {onGrabPointerDown && (
                        <button
                            type="button"
                            onPointerDown={onGrabPointerDown}
                            aria-label="Drag note"
                            className="flex size-7 touch-none cursor-grab items-center justify-center rounded-md text-neutral-500 hover:bg-[#E8DA8A] hover:text-neutral-800 active:cursor-grabbing"
                        >
                            <GripVertical className="size-4" />
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

export default NotesHeader
