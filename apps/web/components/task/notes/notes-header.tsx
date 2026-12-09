"use client"

import { useEffect, useState } from "react"
import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react"
import { CalendarIcon, GripVertical, Trash2 } from "lucide-react"
import { Calendar } from "ui/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "ui/components/popover"
import { cn } from "@/lib/utils"
import { useNotesDebounce } from "./use-notes-debounce"

export type NotesHeaderProps = {
    title: string
    onTitleChange: (title: string) => void
    /** Omit to render the date button with no deadline affordance. */
    deadline?: string | null
    onDeadlineChange?: (deadline: string | null) => void
    /** Omit to render the title with no delete affordance. */
    onDelete?: () => void
    /** Spread onto the grab handle button. Omit to render with no grab handle. */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

export function NotesHeader({
    title,
    onTitleChange,
    deadline,
    onDeadlineChange,
    onDelete,
    dragHandleProps,
    className,
}: NotesHeaderProps) {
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

    // Yesterday and earlier are disabled — today itself stays pickable, so
    // this must be midnight today, not the current moment.
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const selectedDate = deadline ? new Date(deadline) : undefined
    const formattedDeadline = selectedDate?.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    })

    // Calendar/popover show today as the default pick when nothing's been
    // set yet, but the "Due: ..." badge only ever reflects a real, committed
    // deadline — so this stays separate from `formattedDeadline` above.
    const calendarDate = selectedDate ?? startOfToday
    const formattedCalendarDate = calendarDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    })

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

            <div className="flex shrink-0 items-center gap-1">
                {onDeadlineChange && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <button
                                type="button"
                                aria-label={deadline ? "Change deadline" : "Set deadline"}
                                className={cn(
                                    "flex h-7 items-center gap-1 rounded-md px-1.5 hover:bg-[#E8DA8A] hover:text-neutral-800",
                                    deadline ? "text-neutral-700" : "text-neutral-500",
                                )}
                            >
                                <CalendarIcon className="size-4 shrink-0" />
                                {formattedDeadline && (
                                    <span className="text-xs whitespace-nowrap">Due: {formattedDeadline}</span>
                                )}
                            </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-auto p-0">
                            <div className="border-b px-3 py-2 text-sm font-medium text-neutral-800">
                                Date selected: {formattedCalendarDate}
                            </div>
                            <Calendar
                                mode="single"
                                required
                                selected={calendarDate}
                                onSelect={(date) => onDeadlineChange(date.toISOString())}
                                disabled={{ before: startOfToday }}
                            />
                        </PopoverContent>
                    </Popover>
                )}

                {hasActions && (
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover/notes:opacity-100">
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
        </div>
    )
}

export default NotesHeader
