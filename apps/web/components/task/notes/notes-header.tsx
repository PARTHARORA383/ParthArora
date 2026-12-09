"use client"

import { useEffect, useState } from "react"
import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react"
import { GripVertical, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useNotesDebounce } from "./use-notes-debounce"

export type NotesHeaderProps = {
    title: string
    onTitleChange: (title: string) => void
    /** Omit to render the title with no delete affordance. */
    onDelete?: () => void
    /** Spread onto the grab handle button. Omit to render with no grab handle. */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

export function NotesHeader({ title, onTitleChange, onDelete, dragHandleProps, className }: NotesHeaderProps) {
    const hasActions = Boolean(onDelete || dragHandleProps)

    const [draft, setDraft] = useState(title)
    const [isEditing, setIsEditing] = useState(false)

    const { debounced, flush, cancel } = useNotesDebounce(onTitleChange, 600)

    // Stay in sync with external updates, but never clobber active typing.
    useEffect(() => {
        if (!isEditing) setDraft(title)
    }, [title, isEditing])

    const scheduleCommit = (next: string) => {
        const trimmed = next.trim()
        if (!trimmed || trimmed === title) {
            cancel()
            return
        }
        debounced(trimmed)
    }

    const revert = () => {
        cancel()
        setDraft(title)
    }

    const startEditing = () => setIsEditing(true)

    const commitAndBlur = (currentTarget: HTMLTextAreaElement) => {
        setIsEditing(false)
        const trimmed = draft.trim()
        if (trimmed && trimmed !== title) flush(trimmed)
        else revert()
        currentTarget.blur()
    }

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        const next = event.target.value
        setDraft(next)
        scheduleCommit(next)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        // Enter always commits — it never inserts a newline.
        if (event.key === "Enter") {
            event.preventDefault()
            if (draft.trim()) commitAndBlur(event.currentTarget)
            return
        }
        if (event.key === "Escape") {
            revert()
            event.currentTarget.blur()
        }
    }

    const titleClassName = "min-w-0 flex-1 truncate text-sm font-medium text-neutral-900"

    return (
        // Hover is driven by the ancestor Notes card's `group/notes`, so the
        // actions show when hovering anywhere on the note, not just here.
        <div className={cn("flex items-start gap-1", className)}>
            {isEditing ? (
                <textarea
                    autoFocus
                    rows={1}
                    value={draft}
                    placeholder="Untitled"
                    onChange={handleChange}
                    onBlur={(event: FocusEvent<HTMLTextAreaElement>) => commitAndBlur(event.currentTarget)}
                    onKeyDown={handleKeyDown}
                    className={cn(
                        titleClassName,
                        "resize-none overflow-hidden whitespace-nowrap border-none bg-transparent p-0 outline-none placeholder:text-neutral-400",
                    )}
                    aria-label="Note title"
                />
            ) : (
                <div
                    role="textbox"
                    tabIndex={0}
                    onClick={startEditing}
                    onFocus={startEditing}
                    className={cn(
                        titleClassName,
                        "cursor-text whitespace-pre-wrap break-words outline-none",
                        !title.trim() && "text-neutral-400 select-none",
                    )}
                    aria-label="Note title"
                >
                    {title.trim() ? title : "Untitled"}
                </div>
            )}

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

                    {dragHandleProps && (
                        <button
                            type="button"
                            {...dragHandleProps}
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
