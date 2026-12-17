"use client"

import { memo, useMemo } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import { useBoardStore } from "@/lib/store/board-store"
import { Notes } from "./notes"
import type { NotesProps } from "./notes"

type SortableNoteCardProps = Omit<NotesProps, "dragHandleProps"> & {
    categoryId: string
}

/** Wraps a `Notes` card as a dnd-kit sortable item, scoped to its category. */
function SortableNoteCardImpl({ categoryId, ...notesProps }: SortableNoteCardProps) {
    // A boolean selector: only the card whose own flag flips re-renders, not the whole list.
    const reordering = useBoardStore((state) => !!state.reorderingNoteIds[notesProps.id])

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: notesProps.id,
        data: { categoryId },
        // Can't be picked up again while its last move is still being saved.
        disabled: reordering,
    })

    // A fresh object every render would defeat Notes' memo; attributes/listeners are themselves stable.
    const dragHandleProps = useMemo(() => ({ ...attributes, ...listeners }), [attributes, listeners])

    return (
        <TooltipProvider>
            <Tooltip open={reordering ? undefined : false}>
                <TooltipTrigger asChild>
                    <div
                        ref={setNodeRef}
                        data-note-id={notesProps.id}
                        className="no-scrollbar"
                        style={{
                            transform: CSS.Transform.toString(transform),
                            transition,
                            opacity: isDragging ? 0.4 : 1,
                        }}
                    >
                        {/*
                            While saving, the card itself ignores the pointer (so it can't be clicked, ticked or dragged)
                            and is inert for the keyboard. The wrapper above still receives the hover for the tooltip.
                        */}
                        <div
                            inert={reordering}
                            className={cn("transition-opacity duration-200", reordering && "pointer-events-none opacity-50")}
                        >
                            <Notes {...notesProps} dragHandleProps={dragHandleProps} />
                        </div>
                    </div>
                </TooltipTrigger>
                <TooltipContent>Reorder in progress, hold tight</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

export const SortableNoteCard = memo(SortableNoteCardImpl)

export default SortableNoteCard
