"use client"

import { useEffect, useRef, useState } from "react"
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
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useDeleteNote, useNotes, useUpdateNote } from "@/lib/axios/query/notes"
import { SortableNoteCard } from "../notes/sortable-note-card"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: Note[] = []

// The note open in the editor sheet gets a blue border.
const SELECTED_NOTE_CLASS = "border-blue-300 dark:border-blue-500/50"

export function CategoryPanelBody({ category }: { category: Category }) {
    const openNoteId = useBoardStore((state) => state.noteEditor?.id)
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

        try {
            // Only the changed field: the server cascades the done state to subtasks
            // itself, so the card never has to resend (and risk clobbering) them.
            const updated = await updateNote({ id: noteId, input: { done } })

            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            updateNoteInStore(updated.categoryId, updated.id, updated)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            updateNoteInStore(category.id, noteId, { done: previousDone, subtasks: previousSubtasks })
            statusToast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    return (
        <>
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 gap-3 no-scrollbar">
                {notes.map((note) => (
                    <SortableNoteCard
                        key={note.id}
                        categoryId={category.id}
                        id={note.id}
                        className={note.id === openNoteId ? SELECTED_NOTE_CLASS : undefined}
                        title={note.title}
                        content={note.content}
                        done={note.done}
                        deadline={note.deadline}
                        subtasks={note.subtasks}
                        onOpen={() => requestOpenNoteEditor(note)}
                        onDoneChange={(done) => handleDoneChange(note.id, done)}
                        onSubtaskDoneChange={(subtaskId, done) => handleSubtaskDoneChange(note.id, subtaskId, done)}
                        onDelete={() => setNoteToDelete(note)}
                    />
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
