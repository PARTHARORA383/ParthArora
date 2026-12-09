"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { NotesHeader } from "./notes-header"
import { NotesBody } from "./notes-body"

export type NotesProps = {
    /** Seed values — state lives inside this component from then on, no store required. */
    id: string
    title: string
    content: string
    deadline?: string | null
    /** All optional: wire these up only if a host app needs to persist changes. */
    onTitleChange?: (title: string) => void
    onContentChange?: (content: string) => void
    onDeadlineChange?: (deadline: string | null) => void
    onDelete?: () => void
    /**
     * Spread onto the grab handle button — e.g. a drag-and-drop library's own
     * attributes and event listeners. This component doesn't do any dragging
     * itself; a host wires up whatever DnD system it wants and just hands the
     * handle its props. Omit to render without a grab handle.
     */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

/**
 * A self-contained sticky note: title + a rich-text body. Owns its own title
 * state (the body's own content lives inside the Editor) so it can be
 * dropped into any project — a host only needs to pass the initial
 * `id`/`title`/`content` and, optionally, listen for changes to persist them
 * somewhere.
 */
export function Notes({
    id,
    title: initialTitle,
    content,
    deadline,
    onTitleChange,
    onContentChange,
    onDeadlineChange,
    onDelete,
    dragHandleProps,
    className,
}: NotesProps) {
    const [title, setTitle] = useState(initialTitle)

    // A different note was loaded (new `id`): resync from the fresh seed.
    useEffect(() => {
        setTitle(initialTitle)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    const handleTitleChange = (value: string) => {
        setTitle(value)
        onTitleChange?.(value)
    }

    return (
        <div
            className={cn(
                // min-h, not aspect-square: a near-square floor for an empty
                // note, but it still grows past that with its content. A fixed
                // solid light yellow in both themes — a sticky note, not a
                // dark-mode-aware surface.
                "group/notes relative flex w-full min-h-52 flex-col gap-3 rounded-md bg-[#FFF3B0] p-3 pb-6",
                className,
            )}
        >
            <NotesHeader
                title={title}
                onTitleChange={handleTitleChange}
                deadline={deadline}
                onDeadlineChange={onDeadlineChange}
                onDelete={onDelete}
                dragHandleProps={dragHandleProps}
            />

            <NotesBody key={id} content={content} onChange={onContentChange} />
        </div>
    )
}

export default Notes
