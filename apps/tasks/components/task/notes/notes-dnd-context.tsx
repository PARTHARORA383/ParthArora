"use client"

import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragOverEvent,
    type DragStartEvent,
    type Modifier,
} from "@dnd-kit/core"
import { statusToast } from "@/components/task/status-toast"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { playSound, preloadSound, unlockAudio } from "@/lib/sound"
import { dragState } from "./move-done-note"
import { flushWhenIdle } from "@/lib/realtime/event-buffer"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useUpdateNote, useReorderNote } from "@/lib/axios/query/notes"
import { Notes } from "./notes"
import type { Note } from "@/lib/axios/types/notes"

// The whole board, which a dragged note is kept inside (it can move between
// categories, but never render outside the board itself).
export const BOARD_AREA_ATTRIBUTE = "data-board-area"

const CATEGORY_DROPPABLE_PREFIX = "category:"
export const categoryDroppableId = (categoryId: string) => `${CATEGORY_DROPPABLE_PREFIX}${categoryId}`
const categoryIdFromDroppable = (id: string) =>
    id.startsWith(CATEGORY_DROPPABLE_PREFIX) ? id.slice(CATEGORY_DROPPABLE_PREFIX.length) : null

function findNote(notesByCategoryId: Record<string, Note[]>, noteId: string) {
    for (const categoryId in notesByCategoryId) {
        const note = notesByCategoryId[categoryId]?.find((candidate) => candidate.id === noteId)
        if (note) return { note, categoryId }
    }
    return null
}

// A dragged note moves freely but can't leave the board.
const restrictToBoard: Modifier = ({ transform, draggingNodeRect }) => {
    if (!draggingNodeRect) return transform

    const area = document.querySelector(`[${BOARD_AREA_ATTRIBUTE}]`)
    if (!area) return transform

    const bounds = area.getBoundingClientRect()
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

    return {
        ...transform,
        x: clamp(transform.x, bounds.left - draggingNodeRect.left, bounds.right - draggingNodeRect.right),
        y: clamp(transform.y, bounds.top - draggingNodeRect.top, bounds.bottom - draggingNodeRect.bottom),
    }
}

export function NotesDndProvider({ children }: { children: ReactNode }) {
    const [activeNote, setActiveNote] = useState<Note | null>(null)

    // Load the drop sound up front so it plays the instant a note is dropped.
    useEffect(() => {
        void preloadSound("click.mp3")
    }, [])
    const moveNote = useBoardStore((state) => state.moveNote)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: reorderNote } = useReorderNote()

    // Where the dragged note actually started — captured once, at drag start.
    // onDragOver moves the note between store buckets live, as a preview, so
    // by the time onDragEnd (or onDragCancel) runs, the note's CURRENT bucket
    // is already the target, not the source — this is the only place that
    // still remembers which category needs a PUT to make the move real, or
    // where a cancelled drag needs to be put back.
    const origin = useRef<{ categoryId: string; index: number } | null>(null)

    // A drag only starts after the pointer has moved a few pixels, so clicking
    // a checkbox, the title, or the delete button still works as a click.
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

    function handleDragStart(event: DragStartEvent) {
        dragState.active = true
        unlockAudio() // a drag starts from a pointer gesture: allow sound to play at once on drop
        const found = findNote(useBoardStore.getState().notesByCategoryId, String(event.active.id))
        setActiveNote(found?.note ?? null)
        origin.current = found
            ? {
                  categoryId: found.categoryId,
                  index: (useBoardStore.getState().notesByCategoryId[found.categoryId] ?? []).findIndex(
                      (candidate) => candidate.id === found.note.id,
                  ),
              }
            : null
    }

    // Only handles moving a note INTO a different category — reordering within
    // the same one is handled visually by SortableContext itself (from the
    // unchanged array each category renders), and committed for real on drop.
    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event
        if (!over) return

        const notesByCategoryId = useBoardStore.getState().notesByCategoryId
        const found = findNote(notesByCategoryId, String(active.id))
        if (!found) return

        const overId = String(over.id)
        const toCategoryId = categoryIdFromDroppable(overId) ?? findNote(notesByCategoryId, overId)?.categoryId
        if (!toCategoryId || toCategoryId === found.categoryId) return

        const toNotes = notesByCategoryId[toCategoryId] ?? []
        const overIndex = toNotes.findIndex((note) => note.id === overId)
        const toIndex = overIndex === -1 ? toNotes.length : overIndex

        moveNote(found.categoryId, toCategoryId, String(active.id), toIndex)
    }

    async function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event
        dragState.active = false
        setActiveNote(null)
        const start = origin.current
        origin.current = null
        if (!over || !start) {
            flushWhenIdle()
            return
        }

        // The note was dropped on the board: confirm it with a click.
        playSound("click.mp3")

        const notesByCategoryId = useBoardStore.getState().notesByCategoryId
        const found = findNote(notesByCategoryId, String(active.id))
        if (!found) {
            flushWhenIdle()
            return
        }
        const { note, categoryId: currentCategoryId } = found

        const overId = String(over.id)
        const targetCategoryId =
            categoryIdFromDroppable(overId) ?? findNote(notesByCategoryId, overId)?.categoryId ?? currentCategoryId

        // Any cross-category move already happened live, in handleDragOver.
        // A same-category reorder hasn't been committed to the store yet
        // (SortableContext only previews it), so commit it now.
        if (targetCategoryId === currentCategoryId && overId !== String(active.id)) {
            const notes = notesByCategoryId[currentCategoryId] ?? []
            const toIndex = notes.findIndex((candidate) => candidate.id === overId)
            if (toIndex !== -1) moveNote(currentCategoryId, currentCategoryId, note.id, toIndex)
        }

        const finalNotes = useBoardStore.getState().notesByCategoryId[targetCategoryId] ?? []
        const finalIndex = finalNotes.findIndex((candidate) => candidate.id === note.id)
        const prevPosition = finalNotes[finalIndex - 1]?.position
        const nextPosition = finalNotes[finalIndex + 1]?.position

        // Dim and lock the card until the save settles (see SortableNoteCard).
        useBoardStore.getState().setNoteReordering(note.id, true)
        try {
            let version: number | undefined
            if (targetCategoryId !== start.categoryId) {
                const moved = await updateNote({ id: note.id, input: { categoryId: targetCategoryId } })
                version = moved.version
            }
            const reordered = await reorderNote({ id: note.id, input: { prevPosition, nextPosition } })
            updateNoteInStore(targetCategoryId, note.id, {
                position: reordered.position,
                categoryId: reordered.categoryId,
                ...(version !== undefined ? { version } : {}),
            })
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(targetCategoryId) }),
                ...(targetCategoryId !== start.categoryId
                    ? [queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(start.categoryId) })]
                    : []),
            ])
        } catch (err) {
            const latest = findNote(useBoardStore.getState().notesByCategoryId, note.id)
            if (latest) {
                moveNote(latest.categoryId, start.categoryId, note.id, start.index)
            }
            statusToast.error(getApiErrorMessage(err, "Failed to move note"))
        } finally {
            useBoardStore.getState().setNoteReordering(note.id, false)
            flushWhenIdle()
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToBoard]}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={(event) => {
                dragState.active = false
                setActiveNote(null)
                const start = origin.current
                origin.current = null
                if (!start) {
                    flushWhenIdle()
                    return
                }

                // A cancelled drag (e.g. Escape) may have already crossed into
                // another category's bucket live, via onDragOver — put it back
                // where it started.
                const found = findNote(useBoardStore.getState().notesByCategoryId, String(event.active.id))
                if (found && found.categoryId !== start.categoryId) {
                    moveNote(found.categoryId, start.categoryId, String(event.active.id), start.index)
                }
                flushWhenIdle()
            }}
        >
            {children}

            {/*
                No flight-back animation on drop: dnd-kit keeps the source
                item hidden (`isDragging`) until that animation's promise
                resolves, and if it never does (e.g. the tab loses focus
                mid-drop), the item is stuck invisible forever. Settling
                instantly trades a flourish for never leaving a note
                permanently hidden.
            */}
            <DragOverlay dropAnimation={null}>
                {activeNote && (
                    <div className="rotate-2 scale-[1.03] cursor-grabbing shadow-[0_18px_40px_-12px_rgba(0,0,0,0.45)]">
                        <Notes
                            id={activeNote.id}
                            title={activeNote.title}
                            content={activeNote.content}
                            done={activeNote.done}
                            deadline={activeNote.deadline}
                            subtasks={activeNote.subtasks}
                        />
                    </div>
                )}
            </DragOverlay>
        </DndContext>
    )
}
