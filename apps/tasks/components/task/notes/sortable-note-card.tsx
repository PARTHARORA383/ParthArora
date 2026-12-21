"use client"

import { memo, useMemo } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import { useBoardStore } from "@/lib/store/board-store"
import { usePresenceStore } from "@/lib/store/presence-store"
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
    // Someone else has this note open right now (a name, so only this card re-renders when it changes).
    const editingBy = usePresenceStore(
        (state) => state.users.find((user) => user.noteId === notesProps.id && user.userId !== state.selfId)?.name,
    )
    const badge = editingBy !== undefined ? `${editingBy || "Someone"} is editing` : changedBy !== undefined ? `${changedBy} edited` : undefined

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
                            editingBy !== undefined
                                ? "ring-2 ring-sky-400/70"
                                : changedBy !== undefined && "ring-2 ring-amber-400/70",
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
                        {badge !== undefined && (
                            <span
                                className={cn(
                                    "pointer-events-none absolute -top-2 right-3 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                                    editingBy !== undefined ? "bg-sky-400 text-sky-950" : "bg-amber-400 text-amber-950",
                                )}
                            >
                                {editingBy !== undefined && <span className="size-1.5 animate-pulse rounded-full bg-sky-950" />}
                                {badge}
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
