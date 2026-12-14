"use client"

import { GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"
import { NoteDoneCheck, NoteDoneLabel, type useDoneStage } from "./note-done-check"

export type NotesHeaderProps = {
    title: string
    /** Current logical done state — used to decide what a toggle click flips it to. */
    done?: boolean
    onDoneChange?: (done: boolean) => void
    /** The shared tick/strike stage, lifted to the parent so the title and the
     * description preview animate off the same state machine. */
    stage: ReturnType<typeof useDoneStage>
    /** Spread onto the grab handle button. Omit to render with no grab handle. */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

export function NotesHeader({ title, done = false, onDoneChange, stage, dragHandleProps, className }: NotesHeaderProps) {
    return (
        // Hover is driven by the ancestor Notes card's `group/notes`, so the
        // drag handle shows when hovering anywhere on the note, not just here.
        <div className={cn("flex items-start gap-2", className)}>
            {onDoneChange && (
                <NoteDoneCheck
                    filled={stage.filled}
                    onDrawn={stage.onDrawn}
                    onToggle={() => onDoneChange(!done)}
                    className="mt-0.5"
                />
            )}

            {/* max-h-12 (2 lines at text-base's 1.5rem line-height) + overflow
                hidden clamps to 2 lines without -webkit-line-clamp, which
                would make the strikethrough's background paint once across
                the whole block instead of once per wrapped line. */}
            <div className={cn("min-w-0 flex-1 line-clamp-2 overflow-hidden text-sm 2xl:text-base font-medium", !title.trim() && "text-muted-foreground")}>
                <NoteDoneLabel
                    struck={stage.struck}
                    nudging={stage.nudging}
                    onStruck={stage.onStruck}
                    onFlicked={stage.onFlicked}
                    className="break-words"
                >
                    {title.trim() ? title : "Add a title"}
                </NoteDoneLabel>
            </div>

            {/* The card itself opens the editor sheet on click — the handle acts
                on the note directly, so clicks here must never bubble up to that. */}
            {dragHandleProps && (
                <button
                    type="button"
                    {...dragHandleProps}
                    onClick={(event) => event.stopPropagation()}
                    aria-label="Drag note"
                    className="flex size-7 shrink-0 touch-none cursor-grab items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-accent-foreground group-hover/notes:opacity-100 active:cursor-grabbing"
                >
                    <GripVertical className="size-4" />
                </button>
            )}
        </div>
    )
}

export default NotesHeader
