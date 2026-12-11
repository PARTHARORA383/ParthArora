"use client"

import { cn } from "@/lib/utils"
import { NotesHeader } from "./notes-header"

export type NotesProps = {
    id: string
    title: string
    /** Rich-text HTML — only used here to derive a short plain-text preview. */
    content?: string | null
    deadline?: string | null
    onDeadlineChange?: (deadline: string | null) => void
    done?: boolean
    onDoneChange?: (done: boolean) => void
    onDelete?: () => void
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
 * A note card: header (checkbox, title, due date, actions) plus a short
 * plain-text preview of the body. The body itself is written and saved in
 * the NoteEditorSheet, not here — clicking the card opens that sheet.
 */
export function Notes({
    title,
    content,
    deadline,
    onDeadlineChange,
    done,
    onDoneChange,
    onDelete,
    onOpen,
    dragHandleProps,
    className,
}: NotesProps) {
    const preview = content ? toPlainText(content) : ""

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
                "group/notes relative flex min-h-36 w-full flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground",
                onOpen && "cursor-pointer",
                className,
            )}
        >
            <NotesHeader
                title={title}
                deadline={deadline}
                onDeadlineChange={onDeadlineChange}
                done={done}
                onDoneChange={onDoneChange}
                onDelete={onDelete}
                dragHandleProps={dragHandleProps}
            />

            <p className={cn("line-clamp-3 text-sm text-muted-foreground", !preview && "italic")}>
                {preview || "No description"}
            </p>
        </div>
    )
}

export default Notes
