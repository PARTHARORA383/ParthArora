"use client"

import { GripVertical } from "lucide-react"
import { DeleteIcon } from "@/assets/icons"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import { renderInlineMarkdown } from "./inline-markdown"
import { NoteDoneCheck, NoteDoneLabel, type useDoneStage } from "./note-done-check"

export type NotesHeaderProps = {
    title: string
    /** Current logical done state — used to decide what a toggle click flips it to. */
    done?: boolean
    onDoneChange?: (done: boolean) => void
    /** Shows a delete button (with tooltip). The host decides what deleting means, e.g. asking first. */
    onDelete?: () => void
    /** The shared tick/strike stage, lifted to the parent so the title and the
     * description preview animate off the same state machine. */
    stage: ReturnType<typeof useDoneStage>
    /** Spread onto the grab handle button. Omit to render with no grab handle. */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

export function NotesHeader({ title, done = false, onDoneChange, onDelete, stage, dragHandleProps, className }: NotesHeaderProps) {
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
            <div className={cn("min-w-0 flex-1 line-clamp-2 overflow-hidden text-base 2xl:text-lg font-medium", !title.trim() && "text-muted-foreground")}>
                <NoteDoneLabel
                    struck={stage.struck}
                    nudging={stage.nudging}
                    onStruck={stage.onStruck}
                    onFlicked={stage.onFlicked}
                    className="break-words"
                >
                    {title.trim() ? renderInlineMarkdown(title) : "Add a title"}
                </NoteDoneLabel>
            </div>

            {/* The card itself opens the editor sheet on click — these buttons act on
                the note directly, so clicks on them must never bubble up to that. */}
            {(onDelete || dragHandleProps) && (
                <TooltipProvider>
                    <div className="flex shrink-0 items-center gap-0.5">
                        {onDelete && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            onDelete()
                                        }}
                                        onKeyDown={(event) => event.stopPropagation()}
                                        aria-label="Delete note"
                                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover/notes:opacity-100"
                                    >
                                        <DeleteIcon className="size-4" />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>Delete note</TooltipContent>
                            </Tooltip>
                        )}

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
                </TooltipProvider>
            )}
        </div>
    )
}

export default NotesHeader
