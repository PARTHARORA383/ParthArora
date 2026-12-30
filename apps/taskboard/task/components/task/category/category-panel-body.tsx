"use client"

import { memo, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { statusToast } from "@/components/task/status-toast"
import { PillButton } from "ui/components/pill-button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "ui/components/dialog"
import { useTaskboardAccess } from "../taskboard-context"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useDeleteNote, useNotes, useUpdateNote } from "@/lib/axios/query/notes"
import { NoteSkeleton } from "../notes/note-skeleton"
import { SortableNoteCard } from "../notes/sortable-note-card"
import { cancelMoveToBottom, scheduleMoveToBottom, takePendingFlip } from "../notes/move-done-note"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: Note[] = []

// The note open in the editor sheet gets a blue border.
const SELECTED_NOTE_CLASS = "border-blue-300 dark:border-blue-500/50"

type NoteActions = {
    markDone: (noteId: string, done: boolean) => void
    markSubtaskDone: (noteId: string, subtaskId: string, done: boolean) => void
    askDelete: (note: Note) => void
}

/**
 * One card. Memoised, and every prop is stable (the actions live behind a ref), so changing one
 * note re-renders only that note's card instead of the whole list.
 */
const NoteItem = memo(function NoteItem({
    note,
    categoryId,
    selected,
    actions,
    onOpenNote,
    canEdit,
}: {
    note: Note
    categoryId: string
    selected: boolean
    actions: RefObject<NoteActions>
    onOpenNote: (note: Note) => void
    /** False for a read-only viewer: the card then has no tick, delete or drag handle. */
    canEdit: boolean
}) {
    return (
        <SortableNoteCard
            categoryId={categoryId}
            id={note.id}
            className={selected ? SELECTED_NOTE_CLASS : undefined}
            title={note.title}
            content={note.content}
            done={note.done}
            deadline={note.deadline}
            subtasks={note.subtasks}
            onOpen={() => onOpenNote(note)}
            canDrag={canEdit}
            onDoneChange={canEdit ? (done) => actions.current.markDone(note.id, done) : undefined}
            onSubtaskDoneChange={canEdit ? (subtaskId, done) => actions.current.markSubtaskDone(note.id, subtaskId, done) : undefined}
            onDelete={canEdit ? () => actions.current.askDelete(note) : undefined}
        />
    )
})

export function CategoryPanelBody({ category }: { category: Category }) {
    const canEdit = useTaskboardAccess().can("note.manage")
    const openNoteId = useBoardStore((state) => state.noteEditor?.id)
    const creatingNotes = useBoardStore((state) => state.creatingNotesByCategoryId[category.id] ?? 0)
    // This array's order IS the display order — the notes DnD provider owns
    // reordering/reparenting it (optimistically, on drag), so it's rendered
    // as-is rather than re-sorted by `position` on every render.
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const requestOpenNoteEditor = useBoardStore((state) => state.requestOpenNoteEditor)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: deleteNote, isPending: isDeleting } = useDeleteNote()
    const removeNoteInStore = useBoardStore((state) => state.removeNote)
    const [noteToDelete, setNoteToDelete] = useState<Note | null>(null)
    const toggleSeqByNoteId = useRef<Record<string, number>>({})
    const listRef = useRef<HTMLDivElement>(null)
    // The card handlers live behind a ref so their identity never changes (see NoteItem).
    const actionsRef = useRef<NoteActions>({ markDone: () => {}, markSubtaskDone: () => {}, askDelete: () => {} })

    // A note that was just sent to the bottom (see move-done-note.ts): slide every card from where
    // it was to where it is now. Only `transform` is animated, which runs on the compositor, so it
    // stays smooth however many notes there are. Cards far off screen are skipped.
    useLayoutEffect(() => {
        const before = takePendingFlip(category.id)
        const list = listRef.current
        if (!before || !list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const viewportHeight = window.innerHeight
        const margin = 400
        const cards = Array.from(list.querySelectorAll<HTMLElement>(":scope > [data-note-id]"))
        // Read every position first, then write: one layout pass, not one per card.
        const moves = cards.flatMap((card) => {
            const oldTop = before.get(card.dataset.noteId as string)
            if (oldTop === undefined) return []
            const newTop = card.getBoundingClientRect().top
            const delta = oldTop - newTop
            const visible = Math.max(oldTop, newTop) > -margin && Math.min(oldTop, newTop) < viewportHeight + margin
            return Math.abs(delta) > 1 && visible ? [{ card, delta }] : []
        })

        // The card that was sent down is the longest mover. It dims and passes BEHIND the cards it
        // crosses (they sit one layer above it), then returns to full opacity where it lands.
        const longest = Math.max(0, ...moves.map((move) => Math.abs(move.delta)))
        for (const { card, delta } of moves) {
            const isMover = Math.abs(delta) === longest
            card.style.position = "relative"
            card.style.zIndex = isMover ? "0" : "1"

            const animation = card.animate(
                isMover
                    ? [
                          { transform: `translateY(${delta}px)`, opacity: 1, offset: 0 },
                          { opacity: 0.4, offset: 0.25 },
                          { opacity: 0.4, offset: 0.7 },
                          { transform: "translateY(0)", opacity: 1, offset: 1 },
                      ]
                    : [{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
                { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            )
            animation.onfinish = animation.oncancel = () => {
                card.style.position = ""
                card.style.zIndex = ""
            }
        }
    }, [notes, category.id])

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    // Subtask toggles on the same note run one after another: each PUT carries the
    // note's version, so a second click fired before the first response would
    // otherwise be sent with a stale version and rejected with a 409.
    const subtaskQueueByNoteId = useRef<Record<string, Promise<void>>>({})

    const handleSubtaskDoneChange = (noteId: string, subtaskId: string, done: boolean) => {
        const note = useBoardStore.getState().notesByCategoryId[category.id]?.find((candidate) => candidate.id === noteId)
        const previous = note?.subtasks?.find((subtask) => subtask.id === subtaskId)
        if (!note || !previous || previous.done === done) return

        const setSubtaskDone = (value: boolean) => {
            const latest = useBoardStore.getState().notesByCategoryId[category.id]?.find((candidate) => candidate.id === noteId)
            if (!latest) return
            updateNoteInStore(category.id, noteId, {
                subtasks: (latest.subtasks ?? []).map((subtask) =>
                    subtask.id === subtaskId ? { ...subtask, done: value } : subtask,
                ),
            })
        }

        setSubtaskDone(done)

        const run = async () => {
            const latest = useBoardStore.getState().notesByCategoryId[category.id]?.find((candidate) => candidate.id === noteId)
            if (!latest) return

            try {
                const updated = await updateNote({
                    id: noteId,
                    input: {
                        version: latest.version,
                        // The full set is required (omitted subtasks are deleted), but only
                        // `done` differs from what the server has.
                        subtasks: (latest.subtasks ?? []).map((subtask) => ({
                            id: subtask.id,
                            title: subtask.title,
                            done: subtask.done,
                            position: subtask.position,
                        })),
                    },
                })
                // Only take the new version: the store may already hold a later
                // optimistic toggle that this response doesn't know about.
                updateNoteInStore(category.id, noteId, { version: updated.version, updatedAt: updated.updatedAt })
            } catch (err) {
                setSubtaskDone(previous.done)
                statusToast.error(getApiErrorMessage(err, "Failed to update subtask"))
                await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
            }
        }

        subtaskQueueByNoteId.current[noteId] = (subtaskQueueByNoteId.current[noteId] ?? Promise.resolve()).then(run)
    }

    const handleConfirmDelete = async () => {
        if (!noteToDelete) return
        try {
            await deleteNote(noteToDelete.id)
            // Also closes the editor if it is open on this note.
            removeNoteInStore(category.id, noteToDelete.id)
            setNoteToDelete(null)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to delete note"))
        }
    }

    const handleDoneChange = async (noteId: string, done: boolean) => {
        const currentNote = notes.find((note) => note.id === noteId)
        if (!currentNote) return

        const nextSeq = (toggleSeqByNoteId.current[noteId] ?? 0) + 1
        toggleSeqByNoteId.current[noteId] = nextSeq

        const previousDone = currentNote.done
        const previousSubtasks = currentNote.subtasks ?? []
        // The parent's state is pushed onto every subtask, completing or reopening.
        const nextSubtasks = previousSubtasks.map((subtask) => ({ ...subtask, done }))

        updateNoteInStore(category.id, noteId, { done, subtasks: nextSubtasks })
        // Ticked: slide to the bottom once the done animation has played. Un-ticked: stay put.
        if (done) scheduleMoveToBottom(category.id, noteId)
        else cancelMoveToBottom(noteId)

        try {
            // Only the changed field: the server cascades the done state to subtasks
            // itself, so the card never has to resend (and risk clobbering) them.
            const updated = await updateNote({ id: noteId, input: { done } })

            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            updateNoteInStore(updated.categoryId, updated.id, updated)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            cancelMoveToBottom(noteId)
            updateNoteInStore(category.id, noteId, { done: previousDone, subtasks: previousSubtasks })
            statusToast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    const latestActions: NoteActions = {
        markDone: handleDoneChange,
        markSubtaskDone: handleSubtaskDoneChange,
        askDelete: (note) => setNoteToDelete(note),
    }
    useLayoutEffect(() => {
        actionsRef.current = latestActions
    })

    return (
        <>
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            {/* overflow-anchor: none, so the browser never scrolls the column to follow a card that moved. */}
            <div ref={listRef} data-notes-list={category.id} className="grid grid-cols-1 gap-3 no-scrollbar [overflow-anchor:none]">
                {notes.map((note) => (
                    <NoteItem
                        key={note.id}
                        note={note}
                        categoryId={category.id}
                        selected={note.id === openNoteId}
                        actions={actionsRef}
                        onOpenNote={requestOpenNoteEditor}
                        canEdit={canEdit}
                    />
                ))}
                {Array.from({ length: creatingNotes }, (_, index) => (
                    <NoteSkeleton key={`creating-${index}`} />
                ))}
            </div>
        </SortableContext>

        <Dialog open={noteToDelete !== null} onOpenChange={(open) => { if (!open && !isDeleting) setNoteToDelete(null) }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete note?</DialogTitle>
                    <DialogDescription>
                        This will permanently delete &ldquo;{noteToDelete?.title || "Untitled"}&rdquo; and all of its subtasks.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <PillButton type="button" variant="secondary" onClick={() => setNoteToDelete(null)} disabled={isDeleting}>
                        Cancel
                    </PillButton>
                    <PillButton type="button" variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
                        {isDeleting ? "Deleting..." : "Delete"}
                    </PillButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </>
    )
}

export default CategoryPanelBody
