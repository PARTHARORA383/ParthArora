"use client"

import { useEffect, useRef } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { toast } from "sonner"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useNotes, useUpdateNote } from "@/lib/axios/query/notes"
import { SortableNoteCard } from "../notes/sortable-note-card"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: Note[] = []

export function CategoryPanelBody({ category }: { category: Category }) {
    // This array's order IS the display order — the notes DnD provider owns
    // reordering/reparenting it (optimistically, on drag), so it's rendered
    // as-is rather than re-sorted by `position` on every render.
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const requestOpenNoteEditor = useBoardStore((state) => state.requestOpenNoteEditor)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const toggleSeqByNoteId = useRef<Record<string, number>>({})

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    const handleDoneChange = async (noteId: string, done: boolean) => {
        const currentNote = notes.find((note) => note.id === noteId)
        if (!currentNote) return

        const nextSeq = (toggleSeqByNoteId.current[noteId] ?? 0) + 1
        toggleSeqByNoteId.current[noteId] = nextSeq

        const previousDone = currentNote.done
        const previousSubtasks = currentNote.subtasks ?? []
        // Completing the parent marks all subtasks completed; reopening preserves subtask states.
        const nextSubtasks = done
            ? previousSubtasks.map((subtask) => ({ ...subtask, done: true }))
            : previousSubtasks

        updateNoteInStore(category.id, noteId, { done, subtasks: nextSubtasks })

        try {
            // Only the changed field: the server cascades completion to subtasks
            // itself, so the card never has to resend (and risk clobbering) them.
            const updated = await updateNote({ id: noteId, input: { done } })

            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            updateNoteInStore(updated.categoryId, updated.id, updated)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            if (toggleSeqByNoteId.current[noteId] !== nextSeq) return
            updateNoteInStore(category.id, noteId, { done: previousDone, subtasks: previousSubtasks })
            toast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    return (
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 gap-3 no-scrollbar">
                {notes.map((note) => (
                    <SortableNoteCard
                        key={note.id}
                        categoryId={category.id}
                        id={note.id}
                        title={note.title}
                        content={note.content}
                        done={note.done}
                        subtasks={note.subtasks}
                        onOpen={() => requestOpenNoteEditor(note)}
                        onDoneChange={(done) => handleDoneChange(note.id, done)}
                    />
                ))}
            </div>
        </SortableContext>
    )
}

export default CategoryPanelBody
