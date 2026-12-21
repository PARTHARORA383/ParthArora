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
    /** False for a read-only viewer: no grab handle, and the card can't be dragged. */
    canDrag?: boolean
}

/** Wraps a `Notes` card as a dnd-kit sortable item, scoped to its category. */
function SortableNoteCardImpl({ categoryId, canDrag = true, ...notesProps }: SortableNoteCardProps) {
    // A boolean selector: only the card whose own flag flips re-renders, not the whole list.
    const reordering = useBoardStore((state) => !!state.reorderingNoteIds[notesProps.id])
    // Who just changed this note (live, from a teammate): highlighted for a few seconds.
    const changedBy = useBoardStore((state) => state.remoteChanges[notesProps.id])

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: notesProps.id,
        data: { categoryId },
        // Can't be picked up again while its last move is still being saved.
        disabled: reordering || !canDrag,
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
                        className={cn(
                            "no-scrollbar relative rounded-lg transition-shadow duration-500",
                            changedBy !== undefined && "ring-2 ring-amber-400/70",
                        )}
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
                            <Notes {...notesProps} dragHandleProps={canDrag ? dragHandleProps : undefined} />
                        </div>
                        {changedBy !== undefined && (
                            <span className="pointer-events-none absolute -top-2 right-3 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-medium text-amber-950">
                                {changedBy} edited
                            </span>
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent>Reorder in progress, hold tight</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

export const SortableNoteCard = memo(SortableNoteCardImpl)

export default SortableNoteCard
