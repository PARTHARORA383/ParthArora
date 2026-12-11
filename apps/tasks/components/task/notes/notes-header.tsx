"use client"

import { CalendarIcon, GripVertical, Trash2 } from "lucide-react"
import { Calendar } from "ui/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "ui/components/popover"
import { Checkbox } from "ui/components/checkbox"
import { cn } from "@/lib/utils"

export type NotesHeaderProps = {
    title: string
    /** Omit to render the date button with no deadline affordance. */
    deadline?: string | null
    onDeadlineChange?: (deadline: string | null) => void
    /** Omit to render with no checkbox. */
    done?: boolean
    onDoneChange?: (done: boolean) => void
    /** Omit to render the title with no delete affordance. */
    onDelete?: () => void
    /** Spread onto the grab handle button. Omit to render with no grab handle. */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

export function NotesHeader({
    title,
    deadline,
    onDeadlineChange,
    done,
    onDoneChange,
    onDelete,
    dragHandleProps,
    className,
}: NotesHeaderProps) {
    const hasActions = Boolean(onDelete || dragHandleProps)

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
        <div className={cn("flex items-start gap-2", className)}>
            {onDoneChange && (
                <Checkbox
                    checked={done}
                    onCheckedChange={(checked) => onDoneChange(checked === true)}
                    onClick={(event) => event.stopPropagation()}
                    aria-label="Mark done"
                    className="mt-0.5"
                />
            )}

            <div
                className={cn(
                    "min-w-0 flex-1 truncate text-sm font-semibold text-foreground",
                    !title.trim() && "text-muted-foreground",
                )}
            >
                {title.trim() ? title : "Untitled"}
            </div>

            {/* The card itself opens the editor sheet on click — these controls act
                on the note directly, so clicks here must never bubble up to that. */}
            <div
                className="flex shrink-0 items-center gap-1"
                onClick={(event) => event.stopPropagation()}
            >
                {onDeadlineChange && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <button
                                type="button"
                                aria-label={deadline ? "Change deadline" : "Set deadline"}
                                className={cn(
                                    "flex h-7 items-center gap-1 rounded-md px-1.5 hover:bg-accent hover:text-accent-foreground",
                                    deadline ? "text-foreground" : "text-muted-foreground",
                                )}
                            >
                                <CalendarIcon className="size-4 shrink-0" />
                                {formattedDeadline && (
                                    <span className="text-xs whitespace-nowrap">Due: {formattedDeadline}</span>
                                )}
                            </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-auto p-0">
                            <div className="border-b px-3 py-2 text-sm font-medium text-foreground">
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
                                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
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
