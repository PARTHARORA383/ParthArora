"use client"

import { CheckSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Subtask } from "@/lib/axios/types/notes"
import { NoteDoneLabel, useDoneStage } from "./note-done-check"
import { NotesHeader } from "./notes-header"

export type NotesProps = {
    id: string
    title: string
    /** Rich-text HTML — only used here to derive a short plain-text preview. */
    content?: string | null
    done?: boolean
    subtasks?: Subtask[]
    onDoneChange?: (done: boolean) => void
    /** Opens the note editor sheet for this note — the card itself is just a header + preview. */
    onOpen?: () => void
    /**
     * Spread onto the grab handle button — e.g. a drag-and-drop library's own
     * attributes and event listeners. This component doesn't do any dragging
     * itself; a host wires up whatever DnD system it wants and just hands the
     * handle its props. Omit to render without a grab handle.
     */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

// The editor stores rich text as HTML — strip tags down to a plain-text
// preview rather than rendering it (which would run arbitrary markup).
function toPlainText(html: string) {
    return html
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

/**
 * A note card: header (checkbox, title, drag handle), short plain-text
 * preview of the body, and inline subtask progress/preview when subtasks
 * exist. The body and subtasks are edited in NoteEditorSheet.
 */
export function Notes({ title, content, done, subtasks = [], onDoneChange, onOpen, dragHandleProps, className }: NotesProps) {
    const preview = content ? toPlainText(content) : ""
    // Lifted here (rather than one instance each in the header and the
    // preview) so the title and the description strike through off the same
    // animation instead of drifting out of sync.
    const stage = useDoneStage(done ?? false)

    const totalSubtasks = subtasks.length
    const completedSubtasks = subtasks.filter((subtask) => subtask.done).length
    const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0

    return (
        <div
            role={onOpen ? "button" : undefined}
            tabIndex={onOpen ? 0 : undefined}
            onClick={onOpen}
            onKeyDown={(event) => {
                if (onOpen && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault()
                    onOpen()
                }
            }}
            className={cn(
                "group/notes relative flex min-h-36 w-full flex-col gap-1.5 rounded-lg border bg-card p-3 text-card-foreground",
                onOpen && "cursor-pointer",
                className,
            )}
        >
            <NotesHeader
                title={title}
                done={done}
                onDoneChange={onDoneChange}
                stage={stage}
                dragHandleProps={dragHandleProps}
            />

            <div className={cn(
                "flex min-w-0 flex-1 flex-col justify-between gap-2",
                onDoneChange && "pl-8"
            )}>
                <p className={cn(
                    "line-clamp-3 overflow-hidden text-sm 2xl:text-base text-muted-foreground",
                    !preview && "italic"
                )}>
                    <NoteDoneLabel
                        struck={stage.struck}
                        nudging={false}
                        onStruck={stage.onStruck}
                        onFlicked={() => { }}
                        className="break-words"
                    >
                        {preview || "Add a description"}
                    </NoteDoneLabel>
                </p>

                {totalSubtasks > 0 && (
                    <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1 font-medium">
                                <CheckSquare className="size-3.5" />
                                {completedSubtasks}/{totalSubtasks} subtasks
                            </span>
                            <span>{progressPercent}%</span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-primary transition-[width] duration-200"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Notes
