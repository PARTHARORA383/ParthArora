"use client"

import { memo, useMemo } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Notes } from "./notes"
import type { NotesProps } from "./notes"

type SortableNoteCardProps = Omit<NotesProps, "dragHandleProps"> & {
    categoryId: string
}

/** Wraps a `Notes` card as a dnd-kit sortable item, scoped to its category. */
function SortableNoteCardImpl({ categoryId, ...notesProps }: SortableNoteCardProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: notesProps.id,
        data: { categoryId },
    })

    // A fresh object every render would defeat Notes' memo; attributes/listeners are themselves stable.
    const dragHandleProps = useMemo(() => ({ ...attributes, ...listeners }), [attributes, listeners])

    return (
        <div
            ref={setNodeRef}
            data-note-id={notesProps.id}
            className = "no-scrollbar"
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                opacity: isDragging ? 0.4 : 1,
            }}
        >
            <Notes {...notesProps} dragHandleProps={dragHandleProps} />
        </div>
    )
}

export const SortableNoteCard = memo(SortableNoteCardImpl)

export default SortableNoteCard
