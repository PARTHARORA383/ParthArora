"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Notes } from "./notes"
import type { NotesProps } from "./notes"

type SortableNoteCardProps = Omit<NotesProps, "dragHandleProps"> & {
    categoryId: string
}

/** Wraps a `Notes` card as a dnd-kit sortable item, scoped to its category. */
export function SortableNoteCard({ categoryId, ...notesProps }: SortableNoteCardProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: notesProps.id,
        data: { categoryId },
    })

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
            <Notes {...notesProps} dragHandleProps={{ ...attributes, ...listeners }} />
        </div>
    )
}

export default SortableNoteCard
