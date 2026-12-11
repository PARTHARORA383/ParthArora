"use client"

import { cn } from "@/lib/utils"
import { NoteDoneLabel, useDoneStage } from "./note-done-check"
import { NotesHeader } from "./notes-header"

export type NotesProps = {
    id: string
    title: string
    /** Rich-text HTML — only used here to derive a short plain-text preview. */
    content?: string | null
    done?: boolean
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
 * A note card: header (checkbox, title, drag handle) plus a short plain-text
 * preview of the body. The body itself is written and saved in the
 * NoteEditorSheet, not here — clicking the card opens that sheet.
 */
export function Notes({ title, content, done, onDoneChange, onOpen, dragHandleProps, className }: NotesProps) {
    const preview = content ? toPlainText(content) : ""
    // Lifted here (rather than one instance each in the header and the
    // preview) so the title and the description strike through off the same
    // animation instead of drifting out of sync.
    const stage = useDoneStage(done ?? false)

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
            <NotesHeader title={title} done={done} onDoneChange={onDoneChange} stage={stage} dragHandleProps={dragHandleProps} />

            {/* max-h-12 (2 lines at text-base's 1.5rem line-height) + overflow
                hidden clamps to 2 lines without -webkit-line-clamp, which
                would make the strikethrough's background paint once across
                the whole block instead of once per wrapped line. */}
            <p className={cn("max-h-12 overflow-hidden text-base text-muted-foreground", !preview && "italic")}>
                <NoteDoneLabel
                    struck={stage.struck}
                    // The title already carries the flick — repeating it here
                    // would shake the same card twice for one toggle.
                    nudging={false}
                    onStruck={stage.onStruck}
                    onFlicked={() => {}}
                    className="break-words"
                >
                    {preview || "No description"}
                </NoteDoneLabel>
            </p>
        </div>
    )
}

export default Notes
